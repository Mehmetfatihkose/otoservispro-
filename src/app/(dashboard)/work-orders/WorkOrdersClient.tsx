'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ClipboardList,
  Search,
  PlusCircle,
  LayoutGrid,
  List,
  Filter,
  Car,
  Users,
  Clock,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';
import { WorkOrderStatus, Priority } from '@/types';

interface WorkOrdersClientProps {
  initialWorkOrders: any[];
  employees: any[];
  currentStatus?: string;
  currentPriority?: string;
  currentSearch?: string;
  currentEmployeeId?: string;
  userRole?: string;
}

const KANBAN_COLUMNS: Array<{ status: WorkOrderStatus; title: string; color: string }> = [
  { status: 'WAITING', title: '1. Kabul & Bekliyor', color: 'border-amber-400 bg-amber-50/50' },
  { status: 'DIAGNOSING', title: '2. Diyagnoz & İnceleme', color: 'border-indigo-400 bg-indigo-50/50' },
  { status: 'IN_PROGRESS', title: '3. İşlem / Bakımda', color: 'border-blue-500 bg-blue-50/50' },
  { status: 'WAITING_PART', title: '4. Parça Bekliyor', color: 'border-purple-400 bg-purple-50/50' },
  { status: 'COMPLETED', title: '5. Tamamlandı (Hazır)', color: 'border-emerald-500 bg-emerald-50/50' },
  { status: 'DELIVERED', title: '6. Teslim Edildi', color: 'border-teal-500 bg-teal-50/50' },
  { status: 'CANCELLED', title: '7. İptal Edilenler', color: 'border-slate-400 bg-slate-100/50' },
];

export default function WorkOrdersClient({
  initialWorkOrders,
  employees,
  currentStatus = 'ALL',
  currentPriority = 'ALL',
  currentSearch = '',
  currentEmployeeId = 'ALL',
  userRole,
}: WorkOrdersClientProps) {
  const router = useRouter();
  const showFinance = canViewFinance(userRole);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState(currentSearch);
  const [status, setStatus] = useState(currentStatus);
  const [priority, setPriority] = useState(currentPriority);
  const [employeeId, setEmployeeId] = useState(currentEmployeeId);

  const applyFilters = (newStatus?: string, newPriority?: string, newEmp?: string) => {
    const params = new URLSearchParams();
    const st = newStatus !== undefined ? newStatus : status;
    const pr = newPriority !== undefined ? newPriority : priority;
    const emp = newEmp !== undefined ? newEmp : employeeId;

    if (st && st !== 'ALL') params.set('status', st);
    if (pr && pr !== 'ALL') params.set('priority', pr);
    if (emp && emp !== 'ALL') params.set('assignedEmployeeId', emp);
    if (search.trim()) params.set('search', search.trim());

    router.push(`/work-orders?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-blue-600" />
            İş Emirleri & Servis Süreç Yönetimi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Servise giren tüm araçların işlem adımları, usta atamaları ve durum takibi.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Toggle */}
          <div className="bg-slate-200/80 p-1 rounded-lg flex items-center gap-1">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Liste Görünümü"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Kanban Pano Görünümü"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

          <Link
            href="/work-orders/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Yeni İş Emri Aç</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="İş Emri No (WO-2026-...), Plaka, Müşteri Adı veya Şikayet ile arayın..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-lg text-xs outline-none transition-all"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 shrink-0">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                applyFilters(e.target.value, undefined, undefined);
              }}
              className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-700 outline-none w-full sm:w-auto"
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="WAITING">Bekliyor</option>
              <option value="DIAGNOSING">Diyagnoz</option>
              <option value="IN_PROGRESS">İşlemde</option>
              <option value="WAITING_PART">Parça Bekliyor</option>
              <option value="COMPLETED">Tamamlandı</option>
              <option value="DELIVERED">Teslim Edildi</option>
              <option value="CANCELLED">İptal</option>
            </select>

            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                applyFilters(undefined, e.target.value, undefined);
              }}
              className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-700 outline-none w-full sm:w-auto"
            >
              <option value="ALL">Tüm Öncelikler</option>
              <option value="LOW">Düşük</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">Yüksek</option>
              <option value="URGENT">ACİL</option>
            </select>

            <select
              value={employeeId}
              onChange={(e) => {
                setEmployeeId(e.target.value);
                applyFilters(undefined, undefined, e.target.value);
              }}
              className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-700 outline-none w-full sm:w-auto"
            >
              <option value="ALL">Tüm Ustalar</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="col-span-2 sm:col-span-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
            >
              Ara
            </button>
          </div>
        </form>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Mobile Card List View (Visible on screens < md) */}
          <div className="md:hidden divide-y divide-slate-100">
            {initialWorkOrders.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Kriterlere uygun iş emri bulunamadı.
              </div>
            ) : (
              initialWorkOrders.map((wo) => (
                <div key={wo.id} className="p-4 space-y-3 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs bg-slate-900 text-white px-2.5 py-1 rounded tracking-wider shadow-2xs">
                      {wo.vehicle.plate}
                    </span>
                    <StatusBadge status={wo.status} />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">
                        {wo.vehicle.brand} {wo.vehicle.model}
                      </span>
                      <span className="font-mono text-slate-400 text-[11px]">{wo.orderNumber}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      <span className="font-medium text-slate-500">Şikayet:</span> {wo.customerComplaint}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <div>
                      <span className="font-semibold text-slate-800">{wo.customer.firstName} {wo.customer.lastName}</span>
                      <span className="text-[11px] text-slate-400 block font-mono">{wo.customer.phone}</span>
                    </div>

                    <div className="text-right">
                      {showFinance ? (
                        <>
                          <div className="font-mono font-bold text-slate-900">{formatCurrency(wo.total)}</div>
                          <div className={`text-[10px] font-semibold ${Number(wo.balance) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {Number(wo.balance) > 0 ? `Bakiye: ${formatCurrency(wo.balance)}` : 'Ödendi'}
                          </div>
                        </>
                      ) : (
                        <PriorityBadge priority={wo.priority} />
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/work-orders/${wo.id}`}
                    className="w-full py-2 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg font-bold text-slate-700 text-xs flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>İş Emrini Yönet</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View (Visible on screens >= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                  <th className="py-3.5 px-4">İş Emri No</th>
                  <th className="py-3.5 px-4">Plaka & Araç</th>
                  <th className="py-3.5 px-4">Müşteri</th>
                  <th className="py-3.5 px-4">Şikayet / Teşhis</th>
                  <th className="py-3.5 px-4 text-center">Öncelik</th>
                  <th className="py-3.5 px-4 text-center">Durum</th>
                  <th className="py-3.5 px-4">Görevli Usta</th>
                  {showFinance && <th className="py-3.5 px-4 text-right">Toplam / Kalan</th>}
                  <th className="py-3.5 px-4 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialWorkOrders.length === 0 ? (
                  <tr>
                    <td colSpan={showFinance ? 9 : 8} className="py-12 text-center text-slate-400">
                      Kriterlere uygun iş emri bulunamadı.
                    </td>
                  </tr>
                ) : (
                  initialWorkOrders.map((wo) => (
                    <tr key={wo.id} className="hover:bg-blue-50/40 transition-colors group">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/work-orders/${wo.id}`}
                          className="font-mono font-bold text-xs text-slate-900 group-hover:text-blue-600 block"
                        >
                          {wo.orderNumber}
                        </Link>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {formatDate(wo.entryDate, 'dd.MM.yyyy')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs bg-slate-900 text-white px-2 py-0.5 rounded tracking-wider">
                            {wo.vehicle.plate}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {wo.vehicle.brand} {wo.vehicle.model}
                          {wo.vehicle.engine && (
                            <span className="text-emerald-700 font-medium"> • {wo.vehicle.engine}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {wo.customer.firstName} {wo.customer.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">{wo.customer.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="text-slate-700 font-medium truncate">{wo.customerComplaint}</p>
                        {wo.diagnosis && (
                          <p className="text-[11px] text-slate-400 truncate">Teşhis: {wo.diagnosis}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <PriorityBadge priority={wo.priority} />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <StatusBadge status={wo.status} />
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {wo.assignedEmployee ? (
                          <span className="font-semibold text-slate-800">
                            {wo.assignedEmployee.firstName} {wo.assignedEmployee.lastName}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Atama Yok</span>
                        )}
                      </td>
                      {showFinance && (
                        <td className="py-3.5 px-4 text-right font-mono">
                          <div className="font-bold text-slate-900">{formatCurrency(wo.total)}</div>
                          <div
                            className={`text-[10px] font-semibold ${
                              Number(wo.balance) > 0 ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {Number(wo.balance) > 0 ? `Bakiye: ${formatCurrency(wo.balance)}` : 'Ödendi'}
                          </div>
                        </td>
                      )}
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/work-orders/${wo.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg font-semibold text-slate-700 transition-colors"
                        >
                          <span>Yönet</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Kanban Board View */}
      {viewMode === 'kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-6 items-start min-h-[500px]">
          {KANBAN_COLUMNS.map((col) => {
            const columnOrders = initialWorkOrders.filter((wo) => wo.status === col.status);

            return (
              <div
                key={col.status}
                className={`rounded-xl border-t-4 bg-white border border-slate-200 shadow-xs p-3 flex flex-col w-72 shrink-0 max-h-[calc(100vh-220px)] ${col.color}`}
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                  <h4 className="font-bold text-xs text-slate-800 tracking-tight">{col.title}</h4>
                  <span className="bg-slate-100 text-slate-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                    {columnOrders.length}
                  </span>
                </div>

                <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                  {columnOrders.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-slate-400">Araç yok</div>
                  ) : (
                    columnOrders.map((wo) => (
                      <Link
                        key={wo.id}
                        href={`/work-orders/${wo.id}`}
                        className="p-3 bg-white hover:bg-blue-50/50 rounded-lg border border-slate-200 shadow-2xs hover:shadow-xs transition-all block group"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-mono font-bold text-xs bg-slate-900 text-white px-2 py-0.5 rounded">
                            {wo.vehicle.plate}
                          </span>
                          <PriorityBadge priority={wo.priority} />
                        </div>

                        <p className="font-bold text-xs text-slate-900 group-hover:text-blue-600 line-clamp-1">
                          {wo.vehicle.brand} {wo.vehicle.model}
                        </p>
                        {wo.vehicle.engine && (
                          <p className="text-[10px] text-emerald-700 font-semibold line-clamp-1">
                            ⚡ {wo.vehicle.engine}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-500">
                          {wo.customer.firstName} {wo.customer.lastName}
                        </p>

                        <p className="text-[11px] text-slate-600 mt-1.5 line-clamp-2 italic bg-slate-50 p-1.5 rounded">
                          &quot;{wo.customerComplaint}&quot;
                        </p>

                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          {showFinance ? (
                            <span className="font-mono font-bold text-slate-900">
                              {formatCurrency(wo.total)}
                            </span>
                          ) : (
                            <span className="text-slate-500 font-semibold text-[10px]">
                              {wo.assignedEmployee ? `${wo.assignedEmployee.firstName} Usta` : 'Atölyede'}
                            </span>
                          )}
                          <span className="text-slate-400 font-mono text-[10px]">
                            {wo.orderNumber}
                          </span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
