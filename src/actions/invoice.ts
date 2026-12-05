'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { InvoiceStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

import { sanitizeData } from '@/lib/utils';

export async function getInvoices(search?: string) {
  const where: any = {};

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { invoiceNumber: { contains: term, mode: 'insensitive' } },
      { customer: { firstName: { contains: term, mode: 'insensitive' } } },
      { customer: { lastName: { contains: term, mode: 'insensitive' } } },
      { vehicle: { plate: { contains: term, mode: 'insensitive' } } },
    ];
  }

  const invoices = await prisma.invoice.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: true,
      vehicle: true,
      workOrder: true,
      items: true,
    },
  });

  return sanitizeData(invoices);
}

export async function getInvoiceById(id: string) {
  const invoice = await prisma.invoice.findFirst({
    where: {
      OR: [{ id }, { invoiceNumber: id }],
    },
    include: {
      customer: true,
      vehicle: true,
      workOrder: {
        include: {
          assignedEmployee: true,
        },
      },
      items: {
        include: {
          product: true,
          service: true,
        },
      },
      payments: {
        include: {
          receivedBy: true,
        },
      },
    },
  });

  return sanitizeData(invoice);
}

async function generateInvoiceNumber(): Promise<string> {
  const now = new Date();
  const prefix = `FT-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  // Atomik numara üretimi
  const result = await prisma.$queryRaw<[{ next_num: bigint }]>`
    SELECT COALESCE(MAX(CAST(SUBSTRING("invoiceNumber" FROM '([0-9]+)$') AS INTEGER)), 0) + 1 as next_num
    FROM "Invoice"
    WHERE "invoiceNumber" LIKE ${prefix + '%'}
  `;
  
  const nextNumber = Number(result[0].next_num).toString().padStart(5, '0');
  return `${prefix}-${nextNumber}`;
}

export async function createInvoiceFromWorkOrder(workOrderId: string) {
  const session = await requireAuth();

  if (!hasPermission(session.role, 'MANAGE_INVOICES')) {
    return { success: false, error: 'Fatura oluşturma yetkiniz yok.' };
  }

  const workOrder = await prisma.workOrder.findUnique({
    where: { id: workOrderId },
    include: {
      customer: true,
      vehicle: true,
      items: true,
    },
  });

  if (!workOrder) return { success: false, error: 'İş emri bulunamadı.' };

  // Check if invoice already exists for this work order
  const existing = await prisma.invoice.findFirst({
    where: { workOrderId: workOrder.id },
  });
  if (existing) {
    return { success: true, data: sanitizeData(existing) };
  }

  let retries = 3;
  let invoice;

  while (retries > 0) {
    try {
      const invoiceNumber = await generateInvoiceNumber();
      const isPaid = Number(workOrder.balance) <= 0;
      const isPartiallyPaid = Number(workOrder.paidAmount) > 0 && !isPaid;
      const invoiceStatus = isPaid
        ? InvoiceStatus.PAID
        : isPartiallyPaid
        ? InvoiceStatus.PARTIALLY_PAID
        : InvoiceStatus.ISSUED;

      invoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          customerId: workOrder.customerId,
          vehicleId: workOrder.vehicleId,
          workOrderId: workOrder.id,
          status: invoiceStatus,
          subtotal: workOrder.subtotal,
          discount: workOrder.discount,
          tax: workOrder.tax,
          total: workOrder.total,
          paidAmount: workOrder.paidAmount,
          issuedAt: new Date(),
          items: {
            create: workOrder.items.map((item) => ({
              productId: item.productId,
              serviceId: item.serviceId,
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discount: item.discount,
              taxRate: item.taxRate,
              total: item.total,
            })),
          },
        },
      });

      // Link all existing work order payments to this invoice
      await prisma.payment.updateMany({
        where: { workOrderId: workOrder.id, invoiceId: null },
        data: { invoiceId: invoice.id },
      });

      break;
    } catch (error: any) {
      if (error.code === 'P2002' && retries > 1) {
        retries--;
        continue;
      }
      return { success: false, error: 'Fatura oluşturulurken bir hata oluştu.' };
    }
  }

  if (!invoice) {
    return { success: false, error: 'Fatura oluşturulamadı.' };
  }

  await logAudit({
    userId: session.userId,
    action: 'CREATE_INVOICE_FROM_WORK_ORDER',
    entity: 'Invoice',
    entityId: invoice.id,
    newValue: invoice,
  });

  revalidatePath('/invoices');
  revalidatePath(`/work-orders/${workOrderId}`);
  return { success: true, data: sanitizeData(invoice) };
}
