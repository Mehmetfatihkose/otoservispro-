'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

import { sanitizeData } from '@/lib/utils';

export async function getNotifications() {
  const session = await requireAuth();

  const notifications = await prisma.notification.findMany({
    where: {
      OR: [{ userId: session.userId }, { userId: null }],
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return sanitizeData(notifications);
}

export async function markNotificationAsRead(id: string) {
  await requireAuth();

  await prisma.notification.update({
    where: { id },
    data: { readAt: new Date() },
  });

  revalidatePath('/');
  return { success: true };
}

export async function markAllNotificationsAsRead() {
  const session = await requireAuth();

  await prisma.notification.updateMany({
    where: {
      OR: [{ userId: session.userId }, { userId: null }],
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  revalidatePath('/');
  return { success: true };
}
