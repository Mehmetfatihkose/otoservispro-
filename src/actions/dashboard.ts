'use server';

import { prisma } from '@/lib/prisma';
import { FinanceType, WorkOrderStatus } from '@prisma/client';
import { startOfDay, startOfWeek, startOfMonth, subMonths, format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { sanitizeData } from '@/lib/utils';
import { requireAuth } from '@/lib/auth';

export async function getDashboardData() {
  await requireAuth();

  const now = new Date();
  const dayStart = startOfDay(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);

  // 1. Revenue & Expense Aggregations
  const [
    todayIncomeAgg,
    weekIncomeAgg,
    monthIncomeAgg,
    monthExpenseAgg,
    openOrdersCount,
    todayVehiclesCount,
    waitingDeliveryCount,
    waitingPartsCount,
    products,
    pendingSalariesCount,
    recentWorkOrders,
    recentNotifications,
    unpaidWorkOrdersAgg,
  ] = await Promise.all([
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
    prisma.workOrder.count({
      where: {
        status: {
          notIn: [WorkOrderStatus.COMPLETED, WorkOrderStatus.DELIVERED, WorkOrderStatus.CANCELLED],
        },
      },
    }),
    prisma.workOrder.count({
      where: { entryDate: { gte: dayStart } },
    }),
    prisma.workOrder.count({
      where: { status: WorkOrderStatus.COMPLETED },
    }),
    prisma.workOrder.count({
      where: { status: WorkOrderStatus.WAITING_PART },
    }),
    prisma.product.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true, sku: true, currentStock: true, minStock: true, unit: true },
    }),
    prisma.employeeSalary.count({
      where: { status: 'PENDING' },
    }),
    prisma.workOrder.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        vehicle: true,
        assignedEmployee: true,
      },
    }),
    prisma.notification.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.workOrder.aggregate({
      where: {
        status: { not: WorkOrderStatus.CANCELLED },
        balance: { gt: 0 },
      },
      _sum: { balance: true },
      _count: { id: true },
    }),
  ]);

  const criticalStockList = products.filter(
    (p) => Number(p.currentStock) <= Number(p.minStock)
  );

  const monthIncome = Number(monthIncomeAgg._sum.amount || 0);
  const monthExpense = Number(monthExpenseAgg._sum.amount || 0);
  const netProfit = monthIncome - monthExpense;

  // 2. Monthly Trend for Last 6 Months (for Recharts)
  const monthlyTrend: { month: string; gelir: number; gider: number; netKar: number }[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = subMonths(now, i);
    const mStart = startOfMonth(d);
    const mEnd = new Date(mStart.getFullYear(), mStart.getMonth() + 1, 0, 23, 59, 59);

    const [inc, exp] = await Promise.all([
      prisma.financialTransaction.aggregate({
        where: {
          type: FinanceType.INCOME,
          createdAt: { gte: mStart, lte: mEnd },
        },
        _sum: { amount: true },
      }),
      prisma.financialTransaction.aggregate({
        where: {
          type: FinanceType.EXPENSE,
          createdAt: { gte: mStart, lte: mEnd },
        },
        _sum: { amount: true },
      }),
    ]);

    const incomeVal = Number(inc._sum.amount || 0);
    const expenseVal = Number(exp._sum.amount || 0);

    monthlyTrend.push({
      month: format(d, 'MMM yyyy', { locale: tr }),
      gelir: incomeVal,
      gider: expenseVal,
      netKar: incomeVal - expenseVal,
    });
  }

  // 3. Status Breakdown
  const statusCounts = await prisma.workOrder.groupBy({
    by: ['status'],
    _count: { id: true },
  });

  const statusMap: Record<string, number> = {};
  statusCounts.forEach((sc) => {
    statusMap[sc.status] = sc._count.id;
  });

  return sanitizeData({
    kpis: {
      todayRevenue: Number(todayIncomeAgg._sum.amount || 0),
      weekRevenue: Number(weekIncomeAgg._sum.amount || 0),
      monthRevenue: monthIncome,
      monthExpense: monthExpense,
      netProfit,
      openWorkOrders: openOrdersCount,
      todayVehicles: todayVehiclesCount,
      waitingDelivery: waitingDeliveryCount,
      waitingParts: waitingPartsCount,
      criticalStockCount: criticalStockList.length,
      pendingSalariesCount,
      totalCustomerReceivables: Number(unpaidWorkOrdersAgg._sum.balance || 0),
      unpaidWorkOrdersCount: unpaidWorkOrdersAgg._count.id,
    },
    monthlyTrend,
    statusMap,
    criticalStockList,
    recentWorkOrders,
    recentNotifications,
  });
}
