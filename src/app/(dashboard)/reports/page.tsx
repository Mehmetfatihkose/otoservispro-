import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { canViewReports } from '@/lib/rbac';
import { getFinancialReports, getServiceReports, getInventoryReports } from '@/actions/reports';
import ReportsClient from './ReportsClient';

export default async function ReportsPage() {
  const session = await getSession();
  if (!canViewReports(session?.role)) {
    redirect('/');
  }

  const [financialData, serviceData, inventoryData] = await Promise.all([
    getFinancialReports(),
    getServiceReports(),
    getInventoryReports(),
  ]);

  return (
    <ReportsClient
      financialData={financialData}
      serviceData={serviceData}
      inventoryData={inventoryData}
    />
  );
}
