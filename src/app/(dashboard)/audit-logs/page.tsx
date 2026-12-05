import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { canManageSettings } from '@/lib/rbac';
import { getAuditLogs } from '@/actions/audit';
import AuditLogsClient from './AuditLogsClient';

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ entity?: string; action?: string; search?: string }>;
}) {
  const session = await getSession();
  if (!canManageSettings(session?.role)) {
    redirect('/');
  }

  const resolvedSearchParams = await searchParams;
  const entity = resolvedSearchParams?.entity || 'ALL';
  const action = resolvedSearchParams?.action || 'ALL';
  const search = resolvedSearchParams?.search || '';

  const logs = await getAuditLogs({ entity, action, search });

  return <AuditLogsClient initialLogs={logs} currentEntity={entity} currentSearch={search} />;
}

