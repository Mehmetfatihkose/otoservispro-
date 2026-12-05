import React from 'react';
import { WorkOrderStatus, Priority, PaymentMethod, StockMovementType, InvoiceStatus } from '@/types';

export function StatusBadge({ status }: { status: WorkOrderStatus | string }) {
  switch (status) {
    case 'WAITING':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
          Bekliyor
        </span>
      );
    case 'DIAGNOSING':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
          Diyagnoz / İncelemede
        </span>
      );
    case 'IN_PROGRESS':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
          İşlemde
        </span>
      );
    case 'WAITING_PART':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
          Parça Bekliyor
        </span>
      );
    case 'COMPLETED':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
          Tamamlandı
        </span>
      );
    case 'DELIVERED':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 border border-teal-200">
          Teslim Edildi
        </span>
      );
    case 'CANCELLED':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
          İptal Edildi
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
          {status}
        </span>
      );
  }
}

export function PriorityBadge({ priority }: { priority: Priority | string }) {
  switch (priority) {
    case 'LOW':
      return <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Düşük</span>;
    case 'NORMAL':
      return <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">Normal</span>;
    case 'HIGH':
      return <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded font-semibold">Yüksek</span>;
    case 'URGENT':
      return <span className="text-xs font-medium text-rose-700 bg-rose-100 px-2 py-0.5 rounded font-bold animate-pulse">ACİL</span>;
    default:
      return <span className="text-xs text-slate-500">{priority}</span>;
  }
}

export function PaymentMethodBadge({ method }: { method: PaymentMethod | string }) {
  switch (method) {
    case 'CASH':
      return <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-medium">Nakit</span>;
    case 'CREDIT_CARD':
      return <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-medium">Kredi Kartı</span>;
    case 'DEBIT_CARD':
      return <span className="text-xs bg-cyan-50 text-cyan-700 border border-cyan-200 px-2 py-0.5 rounded font-medium">Banka Kartı</span>;
    case 'BANK_TRANSFER':
      return <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-medium">Havale / EFT</span>;
    default:
      return <span className="text-xs bg-slate-50 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-medium">Diğer</span>;
  }
}

export function MovementTypeBadge({ type }: { type: StockMovementType | string }) {
  switch (type) {
    case 'PURCHASE':
      return <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded">Alış / Giriş</span>;
    case 'SALE':
      return <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded">Doğrudan Satış</span>;
    case 'SERVICE_USAGE':
      return <span className="text-xs bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded">Servis Kullanımı</span>;
    case 'RETURN':
      return <span className="text-xs bg-amber-50 text-amber-700 font-semibold px-2 py-0.5 rounded">İade</span>;
    case 'DAMAGE':
      return <span className="text-xs bg-rose-50 text-rose-700 font-semibold px-2 py-0.5 rounded">Fire / Hasar</span>;
    case 'ADJUSTMENT':
      return <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded">Sayım Düzeltme</span>;
    default:
      return <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{type}</span>;
  }
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus | string }) {
  switch (status) {
    case 'PAID':
      return <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800">Ödendi</span>;
    case 'ISSUED':
      return <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-amber-100 text-amber-800">Ödeme Bekliyor</span>;
    case 'PARTIALLY_PAID':
      return <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-blue-100 text-blue-800">Kısmi Ödendi</span>;
    case 'CANCELLED':
      return <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-rose-100 text-rose-800">İptal</span>;
    default:
      return <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-100 text-slate-800">{status}</span>;
  }
}
