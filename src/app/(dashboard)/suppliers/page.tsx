import React from 'react';
import { getSession } from '@/lib/auth';
import { getSuppliers } from '@/actions/supplier';
import SuppliersClient from './SuppliersClient';

export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getSession(),
    searchParams,
  ]);
  const search = resolvedParams?.search || '';
  const suppliers = await getSuppliers(search);

  return (
    <SuppliersClient
      initialSuppliers={suppliers}
      initialSearch={search}
      userRole={session?.role}
    />
  );
}

