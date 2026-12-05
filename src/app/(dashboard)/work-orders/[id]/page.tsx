import React from 'react';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getWorkOrderById } from '@/actions/workOrder';
import { getProducts } from '@/actions/inventory';
import { getServices } from '@/actions/service';
import { getAssignableEmployees } from '@/actions/employee';
import { getSettings } from '@/actions/settings';
import WorkOrderDetailClient from './WorkOrderDetailClient';

export default async function WorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getSession(),
    params,
  ]);

  const [workOrder, products, services, employees, settings] = await Promise.all([
    getWorkOrderById(resolvedParams.id),
    getProducts(),
    getServices(),
    getAssignableEmployees(),
    getSettings(),
  ]);

  if (!workOrder) {
    notFound();
  }

  return (
    <WorkOrderDetailClient
      workOrder={workOrder}
      products={products}
      services={services}
      employees={employees}
      settings={settings}
      userRole={session?.role}
    />
  );
}
