import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { canViewFinance } from '@/lib/rbac';
import { getFinancialTransactions, getFinanceSummary } from '@/actions/finance';
import FinanceClient from './FinanceClient';
import { FinanceType } from '@/types';

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: FinanceType;
    category?: string;
    search?: string;
  }>;
}) {
  const session = await getSession();
  if (!canViewFinance(session?.role)) {
    redirect('/');
  }

  const resolvedParams = await searchParams;
  const type = resolvedParams?.type;
  const category = resolvedParams?.category;
  const search = resolvedParams?.search;

  const [transactions, summary] = await Promise.all([
    getFinancialTransactions({ type, category, search }),
    getFinanceSummary(),
  ]);

  return (
    <FinanceClient
      transactions={transactions}
      summary={summary}
      currentType={type}
      currentCategory={category}
      currentSearch={search}
    />
  );
}
