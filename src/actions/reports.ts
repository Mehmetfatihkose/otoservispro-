'use server';

import { prisma } from '@/lib/prisma';
import { FinanceType, WorkOrderStatus } from '@prisma/client';
import { sanitizeData } from '@/lib/utils';
import { requireAuth } from '@/lib/auth';
import { canViewReports } from '@/lib/rbac';

export async function getFinancialReports() {
  const session = await requireAuth();
  if (!canViewReports(session.role)) throw new Error('Yetkisiz erişim');

  const transactions = await prisma.financialTransaction.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      createdBy: { select: { name: true } },
    },
  });

  const categories = await prisma.financialTransaction.groupBy({
    by: ['type', 'category'],
    _sum: { amount: true },
    _count: { id: true },
  });

  const paymentMethods = await prisma.financialTransaction.groupBy({
    by: ['paymentMethod'],
    where: { type: FinanceType.INCOME },
    _sum: { amount: true },
    _count: { id: true },
  });

  return sanitizeData({
    transactions,
    categoryBreakdown: categories.map((c) => ({
      type: c.type,
      category: c.category,
      total: Number(c._sum.amount || 0),
      count: c._count.id,
    })),
    paymentMethodBreakdown: paymentMethods.map((p) => ({
      method: p.paymentMethod,
      total: Number(p._sum.amount || 0),
      count: p._count.id,
    })),
  });
}

export async function getServiceReports() {
  const session = await requireAuth();
  if (!canViewReports(session.role)) throw new Error('Yetkisiz erişim');

  const [workOrders, employees] = await Promise.all([
    prisma.workOrder.findMany({
      include: {
        customer: true,
        vehicle: true,
        assignedEmployee: true,
        items: true,
      },
    }),
    prisma.employee.findMany({
      where: { deletedAt: null },
      include: {
        assignedWorkOrders: true,
      },
    }),
  ]);

  const brandDistribution: Record<string, number> = {};
  const statusDistribution: Record<string, number> = {};

  workOrders.forEach((wo) => {
    const brand = wo.vehicle?.brand || 'Diğer';
    brandDistribution[brand] = (brandDistribution[brand] || 0) + 1;
    statusDistribution[wo.status] = (statusDistribution[wo.status] || 0) + 1;
  });

  const mechanicPerformance = employees.map((emp) => {
    const totalJobs = emp.assignedWorkOrders.length;
    const completedJobs = emp.assignedWorkOrders.filter(
      (wo) => wo.status === WorkOrderStatus.COMPLETED || wo.status === WorkOrderStatus.DELIVERED
    ).length;
    const totalRevenueGenerated = emp.assignedWorkOrders.reduce(
      (acc, wo) => acc + Number(wo.total || 0),
      0
    );

    return {
      id: emp.id,
      name: `${emp.firstName} ${emp.lastName}`,
      position: emp.position,
      totalJobs,
      completedJobs,
      totalRevenueGenerated,
    };
  });

  return sanitizeData({
    totalWorkOrders: workOrders.length,
    brandDistribution: Object.entries(brandDistribution).map(([name, value]) => ({ name, value })),
    statusDistribution: Object.entries(statusDistribution).map(([name, value]) => ({ name, value })),
    mechanicPerformance,
  });
}

export async function getInventoryReports() {
  const session = await requireAuth();
  if (!canViewReports(session.role)) throw new Error('Yetkisiz erişim');

  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    include: {
      category: true,
      supplier: true,
    },
  });

  const totalStockValue = products.reduce(
    (acc, p) => acc + Number(p.currentStock) * Number(p.purchasePrice),
    0
  );

  const totalSaleValue = products.reduce(
    (acc, p) => acc + Number(p.currentStock) * Number(p.salePrice),
    0
  );

  const criticalStockCount = products.filter(
    (p) => Number(p.currentStock) <= Number(p.minStock)
  ).length;

  return sanitizeData({
    totalItems: products.length,
    totalStockValue,
    totalSaleValue,
    potentialProfit: totalSaleValue - totalStockValue,
    criticalStockCount,
    products,
  });
}
