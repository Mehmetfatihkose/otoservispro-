'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { revalidatePath } from 'next/cache';
import { WorkOrderStatus } from '@prisma/client';

import { sanitizeData } from '@/lib/utils';

export async function getCustomers(search?: string) {
  await requireAuth();

  const where: any = {
    deletedAt: null,
  };

  if (search && search.trim()) {
    const term = search.trim();
    const parts = term.split(/\s+/).filter(Boolean);

    const orConditions: any[] = [
      { firstName: { contains: term, mode: 'insensitive' } },
      { lastName: { contains: term, mode: 'insensitive' } },
      { phone: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
      { taxNumber: { contains: term, mode: 'insensitive' } },
    ];

    if (parts.length > 1) {
      orConditions.push({
        AND: [
          { firstName: { contains: parts[0], mode: 'insensitive' } },
          { lastName: { contains: parts.slice(1).join(' '), mode: 'insensitive' } },
        ],
      });
      orConditions.push({
        AND: [
          { firstName: { contains: parts.slice(1).join(' '), mode: 'insensitive' } },
          { lastName: { contains: parts[0], mode: 'insensitive' } },
        ],
      });
    }

    where.OR = orConditions;
  }

  const customers = await prisma.customer.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      vehicles: {
        where: { deletedAt: null },
      },
      workOrders: {
        select: { id: true, total: true, paidAmount: true, balance: true, status: true },
      },
      transactions: true,
    },
  });

  const result = customers.map((c) => {
    // calculate balance: exclude CANCELLED orders and include customer transactions
    const workOrderBalance = c.workOrders
      .filter((wo) => wo.status !== WorkOrderStatus.CANCELLED)
      .reduce((acc, wo) => acc + Number(wo.balance || 0), 0);

    const transactionBalance = (c.transactions || []).reduce((acc: number, tx: any) => {
      if (tx.type === 'DEBIT') return acc + Number(tx.amount || 0);
      if (tx.type === 'CREDIT' || tx.type === 'PAYMENT') return acc - Number(tx.amount || 0);
      return acc;
    }, 0);

    return {
      ...c,
      vehicleCount: c.vehicles.length,
      workOrderCount: c.workOrders.length,
      balance: workOrderBalance + transactionBalance,
    };
  });

  return sanitizeData(result);
}

export async function getCustomerById(id: string) {
  await requireAuth();

  const customer = await prisma.customer.findFirst({
    where: { id, deletedAt: null },
    include: {
      vehicles: {
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
      },
      workOrders: {
        orderBy: { createdAt: 'desc' },
        include: {
          vehicle: true,
          assignedEmployee: true,
        },
      },
      payments: {
        orderBy: { createdAt: 'desc' },
      },
      transactions: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!customer) return null;

  const validWorkOrders = customer.workOrders.filter(
    (wo) => wo.status !== WorkOrderStatus.CANCELLED
  );
  const totalSpent = validWorkOrders.reduce(
    (acc, wo) => acc + Number(wo.total || 0),
    0
  );
  const totalPaid = customer.payments.reduce(
    (acc, p) => acc + Number(p.amount || 0),
    0
  );
  const workOrderBalance = validWorkOrders.reduce(
    (acc, wo) => acc + Number(wo.balance || 0),
    0
  );
  const transactionBalance = (customer.transactions || []).reduce((acc: number, tx: any) => {
    if (tx.type === 'DEBIT') return acc + Number(tx.amount || 0);
    if (tx.type === 'CREDIT' || tx.type === 'PAYMENT') return acc - Number(tx.amount || 0);
    return acc;
  }, 0);

  return sanitizeData({
    ...customer,
    totalSpent,
    totalPaid,
    currentBalance: workOrderBalance + transactionBalance,
  });
}

export async function createCustomer(data: {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address?: string;
  taxNumber?: string;
  nationalId?: string;
  notes?: string;
}) {
  const session = await requireAuth();

  if (!data.firstName || !data.lastName || !data.phone) {
    return { success: false, error: 'Ad, soyad ve telefon zorunludur.' };
  }

  const newCustomer = await prisma.customer.create({
    data: {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || null,
      address: data.address?.trim() || null,
      taxNumber: data.taxNumber?.trim() || null,
      nationalId: data.nationalId?.trim() || null,
      notes: data.notes?.trim() || null,
    },
  });

  await logAudit({
    userId: session.userId,
    action: 'CREATE_CUSTOMER',
    entity: 'Customer',
    entityId: newCustomer.id,
    newValue: newCustomer,
  });

  revalidatePath('/customers');
  return { success: true, data: sanitizeData(newCustomer) };
}

export async function updateCustomer(
  id: string,
  data: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    address?: string;
    taxNumber?: string;
    nationalId?: string;
    notes?: string;
    isActive?: boolean;
  }
) {
  const session = await requireAuth();

  const old = await prisma.customer.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Müşteri bulunamadı.' };

  const updated = await prisma.customer.update({
    where: { id },
    data: {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || null,
      address: data.address?.trim() || null,
      taxNumber: data.taxNumber?.trim() || null,
      nationalId: data.nationalId?.trim() || null,
      notes: data.notes?.trim() || null,
      isActive: data.isActive !== undefined ? data.isActive : old.isActive,
    },
  });

  await logAudit({
    userId: session.userId,
    action: 'UPDATE_CUSTOMER',
    entity: 'Customer',
    entityId: id,
    oldValue: old,
    newValue: updated,
  });

  revalidatePath('/customers');
  revalidatePath(`/customers/${id}`);
  return { success: true, data: sanitizeData(updated) };
}

export async function deleteCustomer(id: string) {
  const session = await requireAuth();

  const old = await prisma.customer.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Müşteri bulunamadı.' };

  // Check active work orders
  const activeOrdersCount = await prisma.workOrder.count({
    where: {
      customerId: id,
      status: {
        notIn: [WorkOrderStatus.COMPLETED, WorkOrderStatus.DELIVERED, WorkOrderStatus.CANCELLED],
      },
    },
  });

  if (activeOrdersCount > 0) {
    return {
      success: false,
      error: `Bu müşterinin atölyede devam eden ${activeOrdersCount} adet aktif iş emri bulunmaktadır. Önce ilgili iş emirlerini tamamlayınız veya iptal ediniz.`,
    };
  }

  // Soft delete
  await prisma.customer.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await logAudit({
    userId: session.userId,
    action: 'DELETE_CUSTOMER',
    entity: 'Customer',
    entityId: id,
    oldValue: old,
  });

  revalidatePath('/customers');
  revalidatePath(`/customers/${id}`);
  return { success: true };
}
