import React from 'react';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getVehicleById } from '@/actions/vehicle';
import { getCustomers } from '@/actions/customer';
import VehicleDetailClient from './VehicleDetailClient';

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getSession(),
    params,
  ]);

  const [vehicle, customers] = await Promise.all([
    getVehicleById(resolvedParams.id),
    getCustomers(),
  ]);

  if (!vehicle) {
    notFound();
  }

  return <VehicleDetailClient vehicle={vehicle} customers={customers || []} userRole={session?.role} />;
}

