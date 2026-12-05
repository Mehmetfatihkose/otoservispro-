import React from 'react';
import { getSession } from '@/lib/auth';
import { getCustomers } from '@/actions/customer';
import { getVehicles } from '@/actions/vehicle';
import { getAssignableEmployees } from '@/actions/employee';
import { getServices } from '@/actions/service';
import { getProducts } from '@/actions/inventory';
import NewWorkOrderClient from './NewWorkOrderClient';

export default async function NewWorkOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string; vehicleId?: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getSession(),
    searchParams,
  ]);
  const [customers, vehicles, employees, services, products] = await Promise.all([
    getCustomers(),
    getVehicles(),
    getAssignableEmployees(),
    getServices(),
    getProducts(),
  ]);

  return (
    <NewWorkOrderClient
      customers={customers}
      vehicles={vehicles}
      employees={employees}
      services={services}
      products={products}
      preselectedCustomerId={resolvedParams?.customerId}
      preselectedVehicleId={resolvedParams?.vehicleId}
      userRole={session?.role}
    />
  );
}

