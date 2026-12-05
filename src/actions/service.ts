'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { revalidatePath } from 'next/cache';

import { sanitizeData } from '@/lib/utils';

export async function getServices(search?: string) {
  const where: any = {
    deletedAt: null,
  };

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { code: { contains: term, mode: 'insensitive' } },
      { category: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
    ];
  }

  const services = await prisma.service.findMany({
    where,
    orderBy: { name: 'asc' },
  });

  return sanitizeData(services);
}

export async function createService(data: {
  name: string;
  code?: string;
  category?: string;
  description?: string;
  defaultPrice: number;
  taxRate?: number;
  standardDurationMinutes?: number;
}) {
  const session = await requireAuth();

  if (!hasPermission(session.role, 'MANAGE_SERVICES')) {
    return { success: false, error: 'Hizmet oluşturma yetkiniz yok.' };
  }

  if (!data.name || data.defaultPrice === undefined) {
    return { success: false, error: 'Hizmet adı ve varsayılan fiyat zorunludur.' };
  }

  const cleanCode = data.code ? data.code.trim().toUpperCase() : null;
  if (cleanCode) {
    const existing = await prisma.service.findFirst({
      where: { code: cleanCode, deletedAt: null },
    });
    if (existing) {
      return { success: false, error: 'Bu hizmet koduna sahip bir hizmet zaten var.' };
    }

    const deletedService = await prisma.service.findFirst({
      where: { code: cleanCode, deletedAt: { not: null } },
    });

    if (deletedService) {
      try {
        const restored = await prisma.service.update({
          where: { id: deletedService.id },
          data: {
            deletedAt: null,
            name: data.name.trim(),
            category: data.category?.trim() || deletedService.category,
            description: data.description?.trim() || deletedService.description,
            defaultPrice: data.defaultPrice,
            taxRate: data.taxRate !== undefined ? data.taxRate : deletedService.taxRate,
            standardDurationMinutes: data.standardDurationMinutes || deletedService.standardDurationMinutes,
          },
        });

        await logAudit({
          userId: session.userId,
          action: 'UPDATE_SERVICE',
          entity: 'Service',
          entityId: restored.id,
          newValue: restored,
          oldValue: deletedService,
        });

        revalidatePath('/services');
        return { success: true, data: sanitizeData(restored) };
      } catch (error: any) {
        return { success: false, error: 'Hizmet geri getirilirken bir hata oluştu.' };
      }
    }
  }

  try {
    const newService = await prisma.service.create({
      data: {
        name: data.name.trim(),
        code: cleanCode,
        category: data.category?.trim() || null,
        description: data.description?.trim() || null,
        defaultPrice: data.defaultPrice,
        taxRate: data.taxRate !== undefined ? data.taxRate : 20,
        standardDurationMinutes: data.standardDurationMinutes || 60,
      },
    });

    await logAudit({
      userId: session.userId,
      action: 'CREATE_SERVICE',
      entity: 'Service',
      entityId: newService.id,
      newValue: newService,
    });

    revalidatePath('/services');
    return { success: true, data: sanitizeData(newService) };
  } catch (error: any) {
    return { success: false, error: 'Hizmet oluşturulurken bir hata oluştu.' };
  }
}

export async function updateService(
  id: string,
  data: {
    name: string;
    code?: string;
    category?: string;
    description?: string;
    defaultPrice: number;
    taxRate?: number;
    standardDurationMinutes?: number;
    isActive?: boolean;
  }
) {
  const session = await requireAuth();

  if (!hasPermission(session.role, 'MANAGE_SERVICES')) {
    return { success: false, error: 'Hizmet güncelleme yetkiniz yok.' };
  }

  const old = await prisma.service.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Hizmet bulunamadı.' };

  const cleanCode = data.code ? data.code.trim().toUpperCase() : null;
  if (cleanCode) {
    const existing = await prisma.service.findFirst({
      where: { code: cleanCode, id: { not: id }, deletedAt: null },
    });
    if (existing) {
      return { success: false, error: 'Bu hizmet kodu başka bir hizmette kullanılıyor.' };
    }
  }

  try {
    const updated = await prisma.service.update({
      where: { id },
      data: {
        name: data.name.trim(),
        code: cleanCode,
        category: data.category?.trim() || null,
        description: data.description?.trim() || null,
        defaultPrice: data.defaultPrice,
        taxRate: data.taxRate !== undefined ? data.taxRate : old.taxRate,
        standardDurationMinutes: data.standardDurationMinutes !== undefined ? data.standardDurationMinutes : old.standardDurationMinutes,
        isActive: data.isActive !== undefined ? data.isActive : old.isActive,
      },
    });

    await logAudit({
      userId: session.userId,
      action: 'UPDATE_SERVICE',
      entity: 'Service',
      entityId: id,
      oldValue: old,
      newValue: updated,
    });

    revalidatePath('/services');
    return { success: true, data: sanitizeData(updated) };
  } catch (error: any) {
    return { success: false, error: 'Hizmet güncellenirken bir hata oluştu.' };
  }
}

export async function deleteService(id: string) {
  const session = await requireAuth();

  const old = await prisma.service.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Hizmet bulunamadı.' };

  await prisma.service.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await logAudit({
    userId: session.userId,
    action: 'DELETE_SERVICE',
    entity: 'Service',
    entityId: id,
    oldValue: old,
  });

  revalidatePath('/services');
  return { success: true };
}
