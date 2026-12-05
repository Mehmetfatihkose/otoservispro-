import React from 'react';
import { getSession } from '@/lib/auth';
import { getCustomers } from '@/actions/customer';
import CustomersClient from './CustomersClient';

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const [session, resolvedSearchParams] = await Promise.all([
    getSession(),
    searchParams,
  ]);

  const search = resolvedSearchParams?.search || '';
  const customers = await getCustomers(search);

  return (
    <CustomersClient
      initialCustomers={customers}
      initialSearch={search}
      userRole={session?.role}
    />
  );
}
