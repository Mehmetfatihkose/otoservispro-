import React from 'react';
import { getServices } from '@/actions/service';
import ServicesClient from './ServicesClient';

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const resolvedParams = await searchParams;
  const search = resolvedParams?.search || '';
  const services = await getServices(search);

  return <ServicesClient initialServices={services} initialSearch={search} />;
}
