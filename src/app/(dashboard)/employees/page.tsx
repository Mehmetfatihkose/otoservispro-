import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { canManageEmployees } from '@/lib/rbac';
import { getEmployees } from '@/actions/employee';
import EmployeesClient from './EmployeesClient';

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const session = await getSession();
  if (!canManageEmployees(session?.role)) {
    redirect('/');
  }

  const resolvedParams = await searchParams;
  const search = resolvedParams?.search || '';
  const employees = await getEmployees(search);

  return <EmployeesClient initialEmployees={employees} initialSearch={search} />;
}
