'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export interface SearchResultItem {
  id: string;
  type: 'VEHICLE' | 'CUSTOMER' | 'WORK_ORDER' | 'PRODUCT';
  title: string;
  subtitle: string;
  link: string;
}

export async function searchGlobal(query: string): Promise<SearchResultItem[]> {
  await requireAuth();
  if (!query || query.trim().length < 2) return [];

  const term = query.trim();

  const [vehicles, customers, workOrders, products] = await Promise.all([
    prisma.vehicle.findMany({
      where: {
        deletedAt: null,
        OR: [
          { plate: { contains: term, mode: 'insensitive' } },
          { vin: { contains: term, mode: 'insensitive' } },
          { brand: { contains: term, mode: 'insensitive' } },
          { model: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: 5,
      include: { customer: true },
    }),
    prisma.customer.findMany({
      where: {
        deletedAt: null,
        OR: [
          { firstName: { contains: term, mode: 'insensitive' } },
          { lastName: { contains: term, mode: 'insensitive' } },
          { phone: { contains: term, mode: 'insensitive' } },
          { email: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: 5,
    }),
    prisma.workOrder.findMany({
      where: {
        OR: [
          { orderNumber: { contains: term, mode: 'insensitive' } },
          { customerComplaint: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: 5,
      include: { vehicle: true, customer: true },
    }),
    prisma.product.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { sku: { contains: term, mode: 'insensitive' } },
          { barcode: { contains: term, mode: 'insensitive' } },
        ],
      },
      take: 5,
    }),
  ]);

  const results: SearchResultItem[] = [];

  vehicles.forEach((v) => {
    results.push({
      id: v.id,
      type: 'VEHICLE',
      title: `${v.plate} - ${v.brand} ${v.model}`,
      subtitle: `Müşteri: ${v.customer.firstName} ${v.customer.lastName} | KM: ${v.mileage.toLocaleString('tr-TR')}`,
      link: `/vehicles/${v.id}`,
    });
  });

  customers.forEach((c) => {
    results.push({
      id: c.id,
      type: 'CUSTOMER',
      title: `${c.firstName} ${c.lastName}`,
      subtitle: `Tel: ${c.phone} ${c.email ? '| ' + c.email : ''}`,
      link: `/customers/${c.id}`,
    });
  });

  workOrders.forEach((wo) => {
    results.push({
      id: wo.id,
      type: 'WORK_ORDER',
      title: `${wo.orderNumber} (${wo.vehicle.plate})`,
      subtitle: `${wo.status} | ${wo.customer.firstName} ${wo.customer.lastName} | Toplam: ₺${Number(wo.total).toFixed(2)}`,
      link: `/work-orders/${wo.id}`,
    });
  });

  products.forEach((p) => {
    results.push({
      id: p.id,
      type: 'PRODUCT',
      title: p.name,
      subtitle: `SKU: ${p.sku} | Barkod: ${p.barcode || '-'} | Stok: ${p.currentStock} ${p.unit} | Fiyat: ₺${Number(p.salePrice).toFixed(2)}`,
      link: `/inventory/${p.id}`,
    });
  });

  return results;
}
