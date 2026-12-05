import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { canManageSettings } from '@/lib/rbac';
import { getSettings } from '@/actions/settings';
import SettingsClient from './SettingsClient';

export default async function SettingsPage() {
  const session = await getSession();
  if (!canManageSettings(session?.role)) {
    redirect('/');
  }

  const settings = await getSettings();
  return <SettingsClient initialSettings={settings} />;
}

