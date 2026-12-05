import React from 'react';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { canViewFinance } from '@/lib/rbac';
import { getInvoiceById } from '@/actions/invoice';
import { getSettings } from '@/actions/settings';
import { InvoicePrintView } from '@/components/print/InvoicePrintView';
import { BackButton } from '@/components/ui/BackButton';

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getSession(),
    params,
  ]);

  if (!canViewFinance(session?.role)) {
    redirect('/');
  }

  const [invoice, settings] = await Promise.all([
    getInvoiceById(resolvedParams.id),
    getSettings(),
  ]);

  if (!invoice) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 no-print">
        <BackButton fallbackUrl="/invoices" />
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Fatura & Servis Fişi #{invoice.invoiceNumber}
          </h2>
          <p className="text-xs text-slate-500">Müşteri resmi servis kabul ve fatura nüshası.</p>
        </div>
      </div>

      <InvoicePrintView
        documentTitle="RESMİ SERVİS FATURASI & HİZMET FİŞİ"
        documentNumber={invoice.invoiceNumber}
        date={invoice.issuedAt}
        deliveryDate={invoice.workOrder?.deliveredAt}
        companyInfo={{
          name: settings.company_name || 'OtoServisPro Oto Bakım & Servis Hizmetleri Ltd. Şti.',
          phone: settings.company_phone || '0212 555 0123',
          email: settings.company_email || 'iletisim@otoservispro.com',
          address: settings.company_address || 'İkitelli OSB, Dolapdere Sanayi Sitesi No:45 İstanbul',
          taxOffice: settings.company_tax_office || 'İkitelli V.D.',
          taxNumber: settings.company_tax_number || '6450123890',
          iban: settings.company_iban || 'TR33 0006 2000 0001 2345 6789 01',
        }}
        customer={{
          name: `${invoice.customer.firstName} ${invoice.customer.lastName}`,
          phone: invoice.customer.phone,
          email: invoice.customer.email,
          address: invoice.customer.address,
          taxNumber: invoice.customer.taxNumber,
        }}
        vehicle={{
          plate: invoice.vehicle?.plate || '-',
          vin: invoice.vehicle?.vin,
          brand: invoice.vehicle?.brand || '',
          model: invoice.vehicle?.model || '',
          modelYear: invoice.vehicle?.modelYear,
          mileage: invoice.workOrder?.mileage,
          fuelLevel: invoice.workOrder?.fuelLevel,
        }}
        mechanicName={
          invoice.workOrder?.assignedEmployee
            ? `${invoice.workOrder.assignedEmployee.firstName} ${invoice.workOrder.assignedEmployee.lastName}`
            : null
        }
        customerComplaint={invoice.workOrder?.customerComplaint}
        diagnosis={invoice.workOrder?.diagnosis}
        items={invoice.items}
        subtotal={Number(invoice.subtotal)}
        discount={Number(invoice.discount)}
        tax={Number(invoice.tax)}
        total={Number(invoice.total)}
        paidAmount={Number(invoice.paidAmount)}
        balance={Number(invoice.total) - Number(invoice.paidAmount)}
        notes={invoice.notes}
      />
    </div>
  );
}
