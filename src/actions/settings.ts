'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { revalidatePath } from 'next/cache';
import { canManageSettings } from '@/lib/rbac';

export async function getSettings() {
  const session = await requireAuth();
  const settings = await prisma.setting.findMany();
  const settingsMap: Record<string, string> = {};
  settings.forEach((s) => {
    settingsMap[s.key] = s.value;
  });
  return settingsMap;
}

export async function updateSettings(data: Record<string, string>) {
  const session = await requireAuth();
  if (!canManageSettings(session.role)) throw new Error('Yetkisiz erişim');

  for (const [key, value] of Object.entries(data)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  await logAudit({
    userId: session.userId,
    action: 'UPDATE_SETTINGS',
    entity: 'Setting',
    entityId: 'ALL',
    newValue: data,
  });

  revalidatePath('/settings');
  return { success: true };
}
