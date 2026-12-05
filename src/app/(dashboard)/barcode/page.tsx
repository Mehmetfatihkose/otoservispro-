import React from 'react';
import { getSession } from '@/lib/auth';
import { getProducts } from '@/actions/inventory';
import BarcodeStationClient from './BarcodeStationClient';

export default async function BarcodeStationPage() {
  const [session, products] = await Promise.all([
    getSession(),
    getProducts(),
  ]);
  return <BarcodeStationClient products={products} userRole={session?.role} />;
}

