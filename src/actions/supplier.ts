'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { canManageFinance } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { TransactionType, FinanceType, PaymentMethod } from '@prisma/client';
import { revalidatePath } from 'next/cache';

import { sanitizeData } from '@/lib/utils';

export async function getSuppliers(search?: string) {
  const session = await requireAuth();

  const where: any = {
    deletedAt: null,
  };

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { companyName: { contains: term, mode: 'insensitive' } },
      { contactName: { contains: term, mode: 'insensitive' } },
      { phone: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
      { taxNumber: { contains: term, mode: 'insensitive' } },
    ];
  }

  const suppliers = await prisma.supplier.findMany({
    where,
    orderBy: { companyName: 'asc' },
    include: {
      products: {
        where: { deletedAt: null },
      },
      transactions: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  return sanitizeData(suppliers);
}

export async function getSupplierById(id: string) {
  const session = await requireAuth();

  const supplier = await prisma.supplier.findFirst({
    where: { id, deletedAt: null },
    include: {
      products: {
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
      },
      transactions: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  return sanitizeData(supplier);
}

export async function createSupplier(data: {
  companyName: string;
  contactName?: string;
  phone: string;
  email?: string;
  address?: string;
  taxNumber?: string;
  taxOffice?: string;
  iban?: string;
  notes?: string;
}) {
  const session = await requireAuth();
  if (session.role !== 'ADMIN' && session.role !== 'SUPER_ADMIN') throw new Error('Yetkisiz erişim');

  if (!data.companyName || !data.phone) {
    return { success: false, error: 'Firma adı ve telefon zorunludur.' };
  }

  const supplier = await prisma.supplier.create({
    data: {
      companyName: data.companyName.trim(),
      contactName: data.contactName?.trim() || null,
      phone: data.phone.trim(),
      email: data.email?.trim() || null,
      address: data.address?.trim() || null,
      taxNumber: data.taxNumber?.trim() || null,
      taxOffice: data.taxOffice?.trim() || null,
      iban: data.iban?.trim() || null,
      notes: data.notes?.trim() || null,
      balance: 0,
    },
  });

  await logAudit({
    userId: session.userId,
    action: 'CREATE_SUPPLIER',
    entity: 'Supplier',
    entityId: supplier.id,
    newValue: supplier,
  });

  revalidatePath('/suppliers');
  return { success: true, data: sanitizeData(supplier) };
}

export async function updateSupplier(
  id: string,
  data: {
    companyName: string;
    contactName?: string;
    phone: string;
    email?: string;
    address?: string;
    taxNumber?: string;
    taxOffice?: string;
    iban?: string;
    notes?: string;
    isActive?: boolean;
  }
) {
  const session = await requireAuth();
  if (session.role !== 'ADMIN' && session.role !== 'SUPER_ADMIN') throw new Error('Yetkisiz erişim');

  const old = await prisma.supplier.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Tedarikçi bulunamadı.' };

  const updated = await prisma.supplier.update({
    where: { id },
    data: {
      companyName: data.companyName.trim(),
      contactName: data.contactName?.trim() || null,
      phone: data.phone.trim(),
      email: data.email?.trim() || null,
      address: data.address?.trim() || null,
      taxNumber: data.taxNumber?.trim() || null,
      taxOffice: data.taxOffice?.trim() || null,
      iban: data.iban?.trim() || null,
      notes: data.notes?.trim() || null,
      isActive: data.isActive !== undefined ? data.isActive : old.isActive,
    },
  });

  await logAudit({
    userId: session.userId,
    action: 'UPDATE_SUPPLIER',
    entity: 'Supplier',
    entityId: id,
    oldValue: old,
    newValue: updated,
  });

  revalidatePath('/suppliers');
  revalidatePath(`/suppliers/${id}`);
  return { success: true, data: sanitizeData(updated) };
}

export async function addSupplierPayment(data: {
  supplierId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  description: string;
}) {
  const session = await requireAuth();
  if (!canManageFinance(session.role)) throw new Error('Yetkisiz erişim');

  const amt = Number(data.amount);
  if (isNaN(amt) || amt <= 0) {
    return { success: false, error: 'Geçerli bir ödeme tutarı giriniz.' };
  }

  const supplier = await prisma.supplier.findUnique({ where: { id: data.supplierId } });
  if (!supplier) return { success: false, error: 'Tedarikçi bulunamadı.' };

  await prisma.$transaction(async (tx) => {
    // Decrement balance
    await tx.supplier.update({
      where: { id: data.supplierId },
      data: { balance: Number(supplier.balance) - amt },
    });

    // Create supplier transaction
    await tx.supplierTransaction.create({
      data: {
        supplierId: data.supplierId,
        type: TransactionType.DEBIT,
        amount: amt,
        description: data.description || 'Tedarikçi cari ödemesi',
      },
    });

    // Create financial transaction (EXPENSE)
    await tx.financialTransaction.create({
      data: {
        type: FinanceType.EXPENSE,
        category: 'Tedarikçi Ödemesi',
        amount: amt,
        paymentMethod: data.paymentMethod,
        description: `Tedarikçi Ödemesi: ${supplier.companyName} (${data.description})`,
        referenceType: 'Supplier',
        referenceId: supplier.id,
        createdById: session.userId,
      },
    });
  });

  await logAudit({
    userId: session.userId,
    action: 'SUPPLIER_PAYMENT',
    entity: 'Supplier',
    entityId: supplier.id,
    newValue: { amount: amt, method: data.paymentMethod },
  });

  revalidatePath(`/suppliers/${data.supplierId}`);
  revalidatePath('/finance');
  return { success: true };
}

export async function deleteSupplier(id: string) {
  const session = await requireAuth();
  if (session.role !== 'ADMIN' && session.role !== 'SUPER_ADMIN') throw new Error('Yetkisiz erişim');

  const old = await prisma.supplier.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Tedarikçi bulunamadı.' };

  await prisma.supplier.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await logAudit({
    userId: session.userId,
    action: 'DELETE_SUPPLIER',
    entity: 'Supplier',
    entityId: id,
    oldValue: old,
  });

  revalidatePath('/suppliers');
  return { success: true };
}
