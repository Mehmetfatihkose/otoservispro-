'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Search,
  Eye,
  User,
  Clock,
  Layers,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { formatDate } from '@/lib/formatters';

interface AuditLogsClientProps {
  initialLogs: any[];
  currentEntity?: string;
  currentSearch?: string;
}

export default function AuditLogsClient({
  initialLogs,
  currentEntity = 'ALL',
  currentSearch = '',
}: AuditLogsClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(currentSearch);
  const [entity, setEntity] = useState(currentEntity);
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (entity !== 'ALL') params.set('entity', entity);
    router.push(`/audit-logs?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          Sistem Denetim İzi & Audit Log
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Tüm veri ekleme, silme, güncelleme, ödeme ve durum değişikliklerinin değiştirilemez log geçmişi.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Entity ID, işlem adı veya kullanıcı adı ile arayın..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-lg text-xs outline-none transition-all"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          </div>

          <select
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-700 outline-none"
          >
            <option value="ALL">Tüm Varlıklar (Entities)</option>
            <option value="WorkOrder">WorkOrder (İş Emri)</option>
            <option value="Customer">Customer (Müşteri)</option>
            <option value="Vehicle">Vehicle (Araç)</option>
            <option value="Product">Product (Yedek Parça)</option>
            <option value="FinancialTransaction">Financial (Finans)</option>
            <option value="Supplier">Supplier (Tedarikçi)</option>
            <option value="Employee">Employee (Personel)</option>
            <option value="User">User (Kullanıcı)</option>
          </select>

          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
          >
            Filtrele
          </button>
        </form>
      </div>

      {/* Mobile Audit Logs Cards */}
      <div className="md:hidden space-y-3">
        {initialLogs.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            Kayıtlı log hareketi bulunamadı.
          </div>
        ) : (
          initialLogs.map((log) => (
            <div key={log.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-mono font-bold text-[11px]">
                  {log.action}
                </span>
                <span className="text-[10px] text-slate-400 font-mono shrink-0">
                  {formatDate(log.createdAt, 'dd.MM.yy HH:mm')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Kullanıcı</span>
                  <span className="font-semibold text-slate-800 text-[11px]">
                    {log.user ? log.user.name : 'Sistem / Anonim'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Varlık</span>
                  <span className="font-semibold text-blue-600 text-[11px]">
                    {log.entity}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                <span className="font-mono text-slate-500 truncate max-w-[180px]">
                  ID: {log.entityId}
                </span>
                <button
                  onClick={() => setSelectedLog(log)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold transition-colors"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>JSON</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Logs Table (Desktop) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Tarih / Saat</th>
                <th className="py-3.5 px-4">Kullanıcı</th>
                <th className="py-3.5 px-4">İşlem / Eylem</th>
                <th className="py-3.5 px-4">Varlık (Entity)</th>
                <th className="py-3.5 px-4">Entity ID</th>
                <th className="py-3.5 px-4">IP Adresi</th>
                <th className="py-3.5 px-4 text-right">Detay Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Kayıtlı log hareketi bulunamadı.
                  </td>
                </tr>
              ) : (
                initialLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 font-mono">
                    <td className="py-3.5 px-4 text-slate-500 font-medium">
                      {formatDate(log.createdAt, 'dd.MM.yyyy HH:mm:ss')}
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 font-sans font-semibold">
                      {log.user ? log.user.name : 'Sistem / Anonim'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-bold text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-sans font-semibold text-blue-600">
                      {log.entity}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-[150px] truncate">
                      {log.entityId}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {log.ipAddress || '127.0.0.1'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-sans">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>JSON İncele</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Snapshot Modal */}
      <Modal
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        title="Audit Log Veri Snapshot Detayı"
        description={selectedLog ? `${selectedLog.action} (${selectedLog.entity} #${selectedLog.entityId})` : ''}
        maxWidth="lg"
      >
        {selectedLog && (
          <div className="space-y-4 text-xs">
            {selectedLog.oldValue && (
              <div>
                <h4 className="font-bold text-rose-700 mb-1">Eski Değer (Old Value):</h4>
                <pre className="p-3 bg-slate-950 text-rose-300 rounded-lg overflow-x-auto text-[11px] font-mono max-h-48">
                  {JSON.stringify(selectedLog.oldValue, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.newValue && (
              <div>
                <h4 className="font-bold text-emerald-700 mb-1">Yeni Değer (New Value):</h4>
                <pre className="p-3 bg-slate-950 text-emerald-300 rounded-lg overflow-x-auto text-[11px] font-mono max-h-60">
                  {JSON.stringify(selectedLog.newValue, null, 2)}
                </pre>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg"
              >
                Kapat
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
