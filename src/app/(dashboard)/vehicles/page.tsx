import React from 'react';
import { getVehicles } from '@/actions/vehicle';
import { getCustomers } from '@/actions/customer';
import VehiclesClient from './VehiclesClient';

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const search = resolvedSearchParams?.search || '';
  const [vehicles, customers] = await Promise.all([
    getVehicles(search),
    getCustomers(),
  ]);

  return <VehiclesClient initialVehicles={vehicles} customers={customers} initialSearch={search} />;
}
