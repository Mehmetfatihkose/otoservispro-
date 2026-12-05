import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { getNotifications } from '@/actions/notifications';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  let notifications: any[] = [];
  try {
    notifications = await getNotifications();
  } catch (err) {
    console.error('Failed to fetch notifications:', err);
  }

  return (
    <DashboardShell
      userRole={session.role}
      userName={session.name}
      notifications={notifications}
    >
      {children}
    </DashboardShell>
  );
}
