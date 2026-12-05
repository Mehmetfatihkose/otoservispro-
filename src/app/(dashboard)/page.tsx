import React from 'react';
import Link from 'next/link';
import { getDashboardData } from '@/actions/dashboard';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/formatters';
import {
  Car,
  Wallet,
  Wrench,
  Barcode,
  Users,
  PlusCircle,
  ArrowRight,
  Printer,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Zap,
  TrendingUp,
  Package,
} from 'lucide-react';
import { getSession } from '@/lib/auth';
import { canViewFinance } from '@/lib/rbac';

export default async function DashboardPage() {
  const session = await getSession();
  const showFinance = canViewFinance(session?.role);

  const data = await getDashboardData();
  const { kpis, recentWorkOrders, criticalStockList } = data;

  return (
    <div className="space-y-6 pb-16">
      {/* Top Welcome & Big Action Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-4 sm:p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 sm:gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold border border-blue-400/20">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              OtoServisPro Hızlı Atölye Masası
            </div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight">
              Hoş Geldiniz, Dükkanınız Kontrolünüzde 🛠️
            </h1>
            <p className="text-xs text-slate-300 max-w-xl">
              Yeni bir araç geldiğinde tek tıkla servisi başlatabilir, atölyedeki işleri ve kasanızı buradan yönetebilirsiniz.
            </p>
          </div>

          {/* Huge Main Action Button */}
          <div className="shrink-0 w-full sm:w-auto">
            <Link
              href="/work-orders/new"
              className="w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2.5 sm:gap-3 transition-all hover:scale-105"
            >
              <PlusCircle className="h-5 w-5" />
              <span>+ YENİ ARAÇ KABUL ET (SERVİS AÇ)</span>
            </Link>
          </div>
        </div>

        {/* Quick Shortcut Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-5 sm:pt-6 border-t border-slate-800/80 mt-5 sm:mt-6 text-xs">
          <Link
            href="/work-orders"
            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 flex items-center gap-2.5 transition-colors font-bold text-slate-200"
          >
            <Car className="h-4 w-4 text-blue-400" />
            <span>Atölyedeki Araçlar ({kpis.openWorkOrders})</span>
          </Link>
          {showFinance ? (
            <Link
              href="/finance"
              className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 flex items-center gap-2.5 transition-colors font-bold text-slate-200"
            >
              <Wallet className="h-4 w-4 text-emerald-400" />
              <span>Kasa & Gelir/Gider</span>
            </Link>
          ) : (
            <Link
              href="/inventory"
              className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 flex items-center gap-2.5 transition-colors font-bold text-slate-200"
            >
              <Package className="h-4 w-4 text-emerald-400" />
              <span>Yedek Parça & Depo</span>
            </Link>
          )}
          <Link
            href="/barcode"
            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 flex items-center gap-2.5 transition-colors font-bold text-slate-200"
          >
            <Barcode className="h-4 w-4 text-amber-400" />
            <span>Barkod Okut / Parça Bul</span>
          </Link>
          <Link
            href="/customers"
            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 flex items-center gap-2.5 transition-colors font-bold text-slate-200"
          >
            <Users className="h-4 w-4 text-purple-400" />
            <span>Müşteri & Telefon Rehberi</span>
          </Link>
        </div>
      </div>

      {/* 4 Main Status Cards */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${showFinance ? 'lg:grid-cols-4' : 'md:grid-cols-3'} gap-4`}>
        {/* Card 1: Revenue for Admin, Today Vehicles for Staff */}
        {showFinance ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500">Bugün Kasaya Giren</span>
              <div className="text-2xl font-black font-mono text-emerald-600">
                {formatCurrency(kpis.todayRevenue)}
              </div>
              <p className="text-[11px] text-slate-400">Bugün yapılan servis tahsilatları</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Wallet className="h-6 w-6" />
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500">Bugün Gelen Araçlar</span>
              <div className="text-2xl font-black font-mono text-emerald-600">
                {kpis.todayVehicles} Araç
              </div>
              <p className="text-[11px] text-slate-400">Bugün servise kabul edilen araç</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Car className="h-6 w-6" />
            </div>
          </div>
        )}

        {/* Card 2: Active Work Orders */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500">Atölyede İşlem Gören</span>
            <div className="text-2xl font-black font-mono text-blue-600">
              {kpis.openWorkOrders} Araç
            </div>
            <p className="text-[11px] text-slate-400">
              Parça bekleyen: {kpis.waitingParts} | Teslim hazır: {kpis.waitingDelivery}
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Wrench className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Net Profit for Admin, Waiting Parts for Staff */}
        {showFinance ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500">Bu Ayki Net Kâr</span>
              <div className="text-2xl font-black font-mono text-slate-900">
                {formatCurrency(kpis.netProfit)}
              </div>
              <p className="text-[11px] text-slate-400">Gelirler eksi (Parça + Personel)</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500">Parça Bekleyen Araçlar</span>
              <div className="text-2xl font-black font-mono text-amber-600">
                {kpis.waitingParts} Araç
              </div>
              <p className="text-[11px] text-slate-400">Tedarikçiden yedek parça bekleniyor</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Clock className="h-6 w-6" />
            </div>
          </div>
        )}

        {/* Card 4: Customer Receivables / Debts for Admin, Waiting Delivery for Staff */}
        {showFinance ? (
          <Link
            href="/customers"
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between hover:border-rose-300 hover:shadow-md transition-all group"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-rose-600">Açık Müşteri Alacakları</span>
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              </div>
              <div className="text-2xl font-black font-mono text-rose-600 group-hover:scale-105 transition-transform origin-left">
                {formatCurrency(kpis.totalCustomerReceivables || 0)}
              </div>
              <p className="text-[11px] text-slate-400">
                {kpis.unpaidWorkOrdersCount || 0} adet bakiyeli iş emri &rarr;
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold group-hover:bg-rose-100 transition-colors">
              <Wallet className="h-6 w-6" />
            </div>
          </Link>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500">Teslime Hazır Araçlar</span>
              <div className="text-2xl font-black font-mono text-emerald-600">
                {kpis.waitingDelivery} Araç
              </div>
              <p className="text-[11px] text-slate-400">Müşteriye teslim edilmeyi bekliyor</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>
        )}
      </div>

      {/* Workshop Live Board: Cars Currently in Service */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-blue-600" />
            <div>
              <h2 className="text-sm font-black text-slate-900">Atölyedeki ve Son Gelen Araçlar</h2>
              <p className="text-[11px] text-slate-400">Araç üzerine tıklayarak fiş yazdırabilir veya teslim edebilirsiniz.</p>
            </div>
          </div>

          <Link
            href="/work-orders"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>Tüm İşleri Gör ({kpis.openWorkOrders})</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {recentWorkOrders.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 space-y-2">
              <p>Şu anda atölyede bekleyen araç bulunmuyor.</p>
              <Link
                href="/work-orders/new"
                className="inline-block font-bold text-blue-600 hover:underline"
              >
                + İlk Araç Kabulünü Yapın
              </Link>
            </div>
          ) : (
            recentWorkOrders.map((wo: any) => (
              <div
                key={wo.id}
                className="p-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                {/* Vehicle & Customer Info */}
                <div className="flex items-center gap-3.5">
                  <div className="bg-slate-900 text-white font-mono font-black text-sm px-3 py-1.5 rounded-lg shrink-0">
                    {wo.vehicle.plate}
                  </div>
                  <div>
                    <Link
                      href={`/work-orders/${wo.id}`}
                      className="font-bold text-slate-900 hover:text-blue-600 text-sm block"
                    >
                      {wo.vehicle.brand} {wo.vehicle.model}
                    </Link>
                    <p className="text-[11px] text-slate-500">
                      Müşteri: <b>{wo.customer.firstName} {wo.customer.lastName}</b> • Tel: {wo.customer.phone}
                    </p>
                  </div>
                </div>

                {/* Status, Amount & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <StatusBadge status={wo.status} />

                  {showFinance ? (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Tutar</span>
                      <span className="font-mono font-black text-slate-900 text-sm">
                        {formatCurrency(wo.total)}
                      </span>
                    </div>
                  ) : (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Öncelik</span>
                      <PriorityBadge priority={wo.priority} />
                    </div>
                  )}

                  <Link
                    href={`/work-orders/${wo.id}`}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-2xs transition-colors shrink-0"
                  >
                    Detay & Fiş ➔
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Critical Stock Warning Bar if any */}
      {criticalStockList.length > 0 && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 text-rose-900">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
            <span>
              <b>Dikkat:</b> Depoda <b>{criticalStockList.length} adet</b> yedek parça minimum stok seviyesinin altına düştü!
            </span>
          </div>
          <Link
            href="/inventory?criticalOnly=true"
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold shrink-0 transition-colors"
          >
            Parçaları Gör
          </Link>
        </div>
      )}
    </div>
  );
}
