import React from 'react';
import { getSession } from '@/lib/auth';
import { getWorkOrders } from '@/actions/workOrder';
import { getAssignableEmployees } from '@/actions/employee';
import WorkOrdersClient from './WorkOrdersClient';

export default async function WorkOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    priority?: string;
    search?: string;
    assignedEmployeeId?: string;
  }>;
}) {
  const [session, resolvedSearchParams] = await Promise.all([
    getSession(),
    searchParams,
  ]);

  const status = resolvedSearchParams?.status || 'ALL';
  const priority = resolvedSearchParams?.priority || 'ALL';
  const search = resolvedSearchParams?.search || '';
  const assignedEmployeeId = resolvedSearchParams?.assignedEmployeeId || 'ALL';

  const [workOrders, employees] = await Promise.all([
    getWorkOrders({ status, priority, search, assignedEmployeeId }),
    getAssignableEmployees(),
  ]);

  return (
    <WorkOrdersClient
      initialWorkOrders={workOrders}
      employees={employees}
      currentStatus={status}
      currentPriority={priority}
      currentSearch={search}
      currentEmployeeId={assignedEmployeeId}
      userRole={session?.role}
    />
  );
}
