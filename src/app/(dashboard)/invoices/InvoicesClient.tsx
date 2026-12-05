'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Search,
  Printer,
  ChevronRight,
  Receipt,
  Car,
  Users,
} from 'lucide-react';
import { InvoiceStatusBadge } from '@/components/ui/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/formatters';

interface InvoicesClientProps {
  initialInvoices: any[];
  initialSearch?: string;
}

export default function InvoicesClient({ initialInvoices, initialSearch = '' }: InvoicesClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/invoices?search=${encodeURIComponent(searchTerm)}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="h-6 w-6 text-blue-600" />
            Faturalar & Servis Fişleri Arşivi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            İş emirlerinden üretilen faturalar, tahsilat durumları ve yazdırılabilir nüshalar.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Fatura No (FAT-...), Müşteri Adı veya Plaka ile arayın..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-lg text-xs outline-none transition-all"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
          >
            Filtrele
          </button>
        </form>
      </div>

      {/* Mobile Invoices Cards */}
      <div className="md:hidden space-y-3">
        {initialInvoices.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            Kayıtlı fatura bulunamadı. İş emirleri detayından fatura oluşturabilirsiniz.
          </div>
        ) : (
          initialInvoices.map((inv) => (
            <div key={inv.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/invoices/${inv.id}`}
                    className="font-mono font-black text-sm text-blue-600 hover:underline block"
                  >
                    {inv.invoiceNumber}
                  </Link>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {formatDate(inv.issuedAt, 'dd.MM.yyyy')}
                  </span>
                </div>
                <InvoiceStatusBadge status={inv.status} />
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="font-semibold text-slate-800">
                  {inv.customer.firstName} {inv.customer.lastName}
                </span>
                {inv.vehicle && (
                  <span className="font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[11px]">
                    {inv.vehicle.plate}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Genel Toplam</span>
                  <span className="font-mono font-black text-slate-900 text-base">
                    {formatCurrency(inv.total)}
                  </span>
                </div>
                <Link
                  href={`/invoices/${inv.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-xs transition-colors shadow-2xs"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Faturayı Gör</span>
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Invoices Table (Desktop) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Fatura No</th>
                <th className="py-3.5 px-4">Tarih</th>
                <th className="py-3.5 px-4">Müşteri</th>
                <th className="py-3.5 px-4">Araç / Plaka</th>
                <th className="py-3.5 px-4 text-center">Durum</th>
                <th className="py-3.5 px-4 text-right">KDV Matrahı</th>
                <th className="py-3.5 px-4 text-right">Genel Toplam</th>
                <th className="py-3.5 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Kayıtlı fatura bulunamadı. İş emirleri detayından fatura oluşturabilirsiniz.
                  </td>
                </tr>
              ) : (
                initialInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <Link href={`/invoices/${inv.id}`} className="hover:text-blue-600">
                        {inv.invoiceNumber}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">
                      {formatDate(inv.issuedAt, 'dd.MM.yyyy')}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {inv.customer.firstName} {inv.customer.lastName}
                    </td>
                    <td className="py-3.5 px-4">
                      {inv.vehicle ? (
                        <span className="font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[11px]">
                          {inv.vehicle.plate}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <InvoiceStatusBadge status={inv.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                      {formatCurrency(inv.subtotal)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                      {formatCurrency(inv.total)}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <Link
                        href={`/invoices/${inv.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-[11px] transition-colors shadow-2xs"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Yazdır / Görüntüle</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
