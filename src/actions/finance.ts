'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { canViewFinance, canManageFinance } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { FinanceType, PaymentMethod } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { startOfDay, startOfWeek, startOfMonth, startOfYear } from 'date-fns';

import { sanitizeData } from '@/lib/utils';

export async function getFinancialTransactions(filters?: {
  type?: FinanceType | string;
  category?: string;
  paymentMethod?: PaymentMethod | string;
  startDate?: string;
  endDate?: string;
  search?: string;
}) {
  const session = await requireAuth();
  if (!canViewFinance(session.role)) throw new Error('Yetkisiz erişim');

  const where: any = {};

  if (filters?.type && filters.type !== 'ALL') {
    where.type = filters.type as FinanceType;
  }

  if (filters?.category && filters.category !== 'ALL') {
    where.category = filters.category;
  }

  if (filters?.paymentMethod && filters.paymentMethod !== 'ALL') {
    where.paymentMethod = filters.paymentMethod as PaymentMethod;
  }

  if (filters?.startDate || filters?.endDate) {
    where.createdAt = {};
    if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
    if (filters.endDate) where.createdAt.lte = new Date(filters.endDate);
  }

  if (filters?.search && filters.search.trim()) {
    const term = filters.search.trim();
    where.OR = [
      { description: { contains: term, mode: 'insensitive' } },
      { category: { contains: term, mode: 'insensitive' } },
    ];
  }

  const txs = await prisma.financialTransaction.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      createdBy: {
        select: { name: true, email: true },
      },
    },
  });

  return sanitizeData(txs);
}

export async function createFinancialTransaction(data: {
  type: FinanceType;
  category: string;
  amount: number;
  paymentMethod: PaymentMethod;
  description: string;
}) {
  const session = await requireAuth();
  if (!canManageFinance(session.role)) throw new Error('Yetkisiz erişim');

  const amt = Number(data.amount);
  if (isNaN(amt) || amt <= 0 || !data.category || !data.description) {
    return { success: false, error: 'Kategori, açıklama ve geçerli bir tutar giriniz.' };
  }

  const transaction = await prisma.financialTransaction.create({
    data: {
      type: data.type,
      category: data.category.trim(),
      amount: amt,
      paymentMethod: data.paymentMethod || PaymentMethod.CASH,
      description: data.description.trim(),
      createdById: session.userId,
    },
  });

  await logAudit({
    userId: session.userId,
    action: `CREATE_FINANCE_${data.type}`,
    entity: 'FinancialTransaction',
    entityId: transaction.id,
    newValue: transaction,
  });

  revalidatePath('/finance');
  revalidatePath('/dashboard');
  return { success: true, data: sanitizeData(transaction) };
}

export async function getFinanceSummary() {
  const session = await requireAuth();
  if (!canViewFinance(session.role)) throw new Error('Yetkisiz erişim');

  const now = new Date();
  const dayStart = startOfDay(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);
  const yearStart = startOfYear(now);

  const [
    allIncomes,
    allExpenses,
    todayIncomes,
    weekIncomes,
    monthIncomes,
    monthExpenses,
    yearIncomes,
    yearExpenses,
  ] = await Promise.all([
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.INCOME },
      _sum: { amount: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.EXPENSE },
      _sum: { amount: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.INCOME, createdAt: { gte: dayStart } },
      _sum: { amount: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.INCOME, createdAt: { gte: weekStart } },
      _sum: { amount: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.INCOME, createdAt: { gte: monthStart } },
      _sum: { amount: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.EXPENSE, createdAt: { gte: monthStart } },
      _sum: { amount: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.INCOME, createdAt: { gte: yearStart } },
      _sum: { amount: true },
    }),
    prisma.financialTransaction.aggregate({
      where: { type: FinanceType.EXPENSE, createdAt: { gte: yearStart } },
      _sum: { amount: true },
    }),
  ]);

  const totalIn = Number(allIncomes._sum.amount || 0);
  const totalOut = Number(allExpenses._sum.amount || 0);

  const mIn = Number(monthIncomes._sum.amount || 0);
  const mOut = Number(monthExpenses._sum.amount || 0);

  return {
    vaultBalance: totalIn - totalOut,
    todayIncome: Number(todayIncomes._sum.amount || 0),
    weekIncome: Number(weekIncomes._sum.amount || 0),
    monthIncome: mIn,
    monthExpense: mOut,
    monthNetProfit: mIn - mOut,
    yearIncome: Number(yearIncomes._sum.amount || 0),
    yearExpense: Number(yearExpenses._sum.amount || 0),
  };
}
