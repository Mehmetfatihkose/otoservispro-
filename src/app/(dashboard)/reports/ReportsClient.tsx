'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Wrench,
  Package,
  Download,
  Car,
  Users,
  Award,
  FileSpreadsheet,
} from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';
import { exportComprehensiveFinanceExcel } from '@/lib/financeAnalytics';

interface ReportsClientProps {
  financialData: any;
  serviceData: any;
  inventoryData: any;
}

export default function ReportsClient({
  financialData,
  serviceData,
  inventoryData,
}: ReportsClientProps) {
  const [activeTab, setActiveTab] = useState<'financial' | 'service' | 'inventory'>('financial');

  const exportCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map((obj) => Object.values(obj).map((v) => `"${v}"`).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = () => {
    if (activeTab === 'financial') {
      if (financialData?.transactions && financialData.transactions.length > 0) {
        exportComprehensiveFinanceExcel(financialData.transactions, {
          companyName: 'OTO SERVİS PRO - KAPSAMLI FİNANSAL RAPOR',
        });
      } else {
        exportCSV(financialData.categoryBreakdown, 'finansal_kategori_raporu');
      }
    } else if (activeTab === 'service') {
      exportCSV(serviceData.mechanicPerformance, 'usta_performans_raporu');
    } else {
      exportCSV(
        inventoryData.products.map((p: any) => ({
          Parca: p.name,
          SKU: p.sku,
          Stok: p.currentStock,
          AlisFiyat: p.purchasePrice,
          SatisFiyat: p.salePrice,
        })),
        'stok_envanter_raporu'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-blue-600" />
            Raporlama & İş Zekası Merkezi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Finansal kâr/zarar, İBAN/Kart/Nakit hareketleri, atölye iş verimliliği ve envanter analizleri.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Excel / Rapor İndir</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-xs font-bold overflow-x-auto whitespace-nowrap scrollbar-none pb-0.5">
        <button
          onClick={() => setActiveTab('financial')}
          className={`pb-3 flex items-center gap-2 transition-colors relative shrink-0 ${
            activeTab === 'financial' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          <span>Finans & Kasa Analizi</span>
          {activeTab === 'financial' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('service')}
          className={`pb-3 flex items-center gap-2 transition-colors relative shrink-0 ${
            activeTab === 'service' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Wrench className="h-4 w-4" />
          <span>Servis & Usta Performansı</span>
          {activeTab === 'service' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 flex items-center gap-2 transition-colors relative shrink-0 ${
            activeTab === 'inventory' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Stok Değeri & Envanter</span>
          {activeTab === 'inventory' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t" />
          )}
        </button>
      </div>

      {/* Tab 1: Financial */}
      {activeTab === 'financial' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Breakdown */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
                Kategori Bazlı Gelir ve Gider Dağılımı
              </h3>
              <div className="space-y-3">
                {financialData.categoryBreakdown.map((cat: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{cat.category}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {cat.count} işlem • {cat.type === 'INCOME' ? 'Gelir' : 'Gider'}
                      </span>
                    </div>
                    <span
                      className={`font-mono font-bold text-sm ${
                        cat.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {cat.type === 'INCOME' ? '+' : '-'}{formatCurrency(cat.total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method Breakdown */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
                Ödeme Yöntemine Göre Tahsilat Payları
              </h3>
              <div className="space-y-3">
                {financialData.paymentMethodBreakdown.map((pm: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{pm.method}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {pm.count} tahsilat
                      </span>
                    </div>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {formatCurrency(pm.total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Service & Mechanic */}
      {activeTab === 'service' && (
        <div className="space-y-6">
          {/* Mechanic Performance Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Teknisyen / Usta İş Gücü ve Ciro Katkısı</h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase">
                    <th className="py-3 px-4">Usta / Personel</th>
                    <th className="py-3 px-4">Görevi</th>
                    <th className="py-3 px-4 text-center">Atanan İş</th>
                    <th className="py-3 px-4 text-center">Tamamlanan</th>
                    <th className="py-3 px-4 text-right">Oluşturulan Toplam Ciro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {serviceData.mechanicPerformance.map((m: any) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{m.name}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-semibold">{m.position}</td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold">{m.totalJobs}</td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-600">
                        {m.completedJobs}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                        {formatCurrency(m.totalRevenueGenerated)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Brand Distribution */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
              <Car className="h-4 w-4 text-blue-600" />
              Servise Gelen Araçların Marka Dağılımı
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {serviceData.brandDistribution.map((b: any) => (
                <div key={b.name} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
                  <span className="text-xs font-bold text-slate-800 block">{b.name}</span>
                  <span className="text-xl font-black font-mono text-blue-600 mt-1 block">{b.value} Araç</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Inventory Valuation */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <span className="text-slate-400 text-xs font-bold uppercase block">Toplam Stok Alış Maliyeti</span>
              <span className="text-2xl font-black font-mono text-slate-900 mt-2 block">
                {formatCurrency(inventoryData.totalStockValue)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1 block">Depodaki parçaların maliyet değeri</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <span className="text-slate-400 text-xs font-bold uppercase block">Tahmini Satış Hacmi</span>
              <span className="text-2xl font-black font-mono text-blue-600 mt-2 block">
                {formatCurrency(inventoryData.totalSaleValue)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1 block">Perakende satış liste toplamı</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <span className="text-slate-400 text-xs font-bold uppercase block">Beklenen Brüt Kâr</span>
              <span className="text-2xl font-black font-mono text-emerald-600 mt-2 block">
                {formatCurrency(inventoryData.potentialProfit)}
              </span>
              <span className="text-[11px] text-slate-500 mt-1 block">Mevcut stoğun kâr marjı</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
