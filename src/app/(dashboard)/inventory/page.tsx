import React from 'react';
import { getSession } from '@/lib/auth';
import { getProducts, getCategories } from '@/actions/inventory';
import { getSuppliers } from '@/actions/supplier';
import InventoryClient from './InventoryClient';

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; categoryId?: string; criticalOnly?: string }>;
}) {
  const [session, resolvedSearchParams] = await Promise.all([
    getSession(),
    searchParams,
  ]);
  const search = resolvedSearchParams?.search || '';
  const categoryId = resolvedSearchParams?.categoryId || 'ALL';
  const criticalOnly = resolvedSearchParams?.criticalOnly === 'true';

  const [products, categories, suppliers] = await Promise.all([
    getProducts(search, categoryId, criticalOnly),
    getCategories(),
    getSuppliers(),
  ]);

  return (
    <InventoryClient
      initialProducts={products}
      categories={categories}
      suppliers={suppliers}
      initialSearch={search}
      initialCategory={categoryId}
      initialCritical={criticalOnly}
      userRole={session?.role}
    />
  );
}

