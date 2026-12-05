import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { canViewFinance } from '@/lib/rbac';
import { getInvoices } from '@/actions/invoice';
import InvoicesClient from './InvoicesClient';

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const session = await getSession();
  if (!canViewFinance(session?.role)) {
    redirect('/');
  }

  const resolvedParams = await searchParams;
  const search = resolvedParams?.search || '';
  const invoices = await getInvoices(search);

  return <InvoicesClient initialInvoices={invoices} initialSearch={search} />;
}
