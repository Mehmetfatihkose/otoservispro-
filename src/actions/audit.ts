'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { sanitizeData } from '@/lib/utils';
import { canManageSettings } from '@/lib/rbac';

export async function getAuditLogs(filters?: {
  entity?: string;
  action?: string;
  search?: string;
}) {
  const session = await requireAuth();
  if (!canManageSettings(session.role)) throw new Error('Yetkisiz erişim');

  const where: any = {};

  if (filters?.entity && filters.entity !== 'ALL') {
    where.entity = filters.entity;
  }

  if (filters?.action && filters.action !== 'ALL') {
    where.action = { contains: filters.action, mode: 'insensitive' };
  }

  if (filters?.search && filters.search.trim()) {
    const term = filters.search.trim();
    where.OR = [
      { entityId: { contains: term, mode: 'insensitive' } },
      { action: { contains: term, mode: 'insensitive' } },
      { user: { name: { contains: term, mode: 'insensitive' } } },
    ];
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });

  return sanitizeData(logs);
}
