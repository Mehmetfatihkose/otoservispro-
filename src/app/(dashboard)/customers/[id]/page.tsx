import React from 'react';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getCustomerById } from '@/actions/customer';
import CustomerDetailClient from './CustomerDetailClient';

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getSession(),
    params,
  ]);

  const customer = await getCustomerById(resolvedParams.id);

  if (!customer) {
    notFound();
  }

  return <CustomerDetailClient customer={customer} userRole={session?.role} />;
}
