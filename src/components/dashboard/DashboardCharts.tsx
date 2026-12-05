'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency } from '@/lib/formatters';

interface DashboardChartsProps {
  monthlyTrend: Array<{
    month: string;
    gelir: number;
    gider: number;
    netKar: number;
  }>;
  statusMap: Record<string, number>;
}

const STATUS_COLORS: Record<string, string> = {
  WAITING: '#f59e0b', // Amber
  DIAGNOSING: '#6366f1', // Indigo
  IN_PROGRESS: '#3b82f6', // Blue
  WAITING_PART: '#a855f7', // Purple
  COMPLETED: '#10b981', // Emerald
  DELIVERED: '#14b8a6', // Teal
  CANCELLED: '#f43f5e', // Rose
};

const STATUS_LABELS: Record<string, string> = {
  WAITING: 'Bekliyor',
  DIAGNOSING: 'Diyagnoz',
  IN_PROGRESS: 'İşlemde',
  WAITING_PART: 'Parça Bekliyor',
  COMPLETED: 'Tamamlandı',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal',
};

export function DashboardCharts({ monthlyTrend, statusMap }: DashboardChartsProps) {
  const pieData = Object.entries(statusMap).map(([status, count]) => ({
    name: STATUS_LABELS[status] || status,
    value: count,
    color: STATUS_COLORS[status] || '#94a3b8',
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-xs border border-slate-800 space-y-1">
          <p className="font-bold text-slate-200">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} style={{ color: entry.color }} className="flex justify-between gap-4">
              <span>{entry.name}:</span>
              <span className="font-mono font-bold">{formatCurrency(entry.value)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Monthly Revenue vs Expense Chart */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Gelir & Gider Trendi (Son 6 Ay)</h3>
            <p className="text-xs text-slate-500">Aylık finansal hareketlerin karşılaştırması</p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                tickFormatter={(val) => `₺${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="gelir" name="Gelir (₺)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="gider" name="Gider (₺)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Work Order Status Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">İş Emri Durum Dağılımı</h3>
          <p className="text-xs text-slate-500">Servisteki araçların anlık aşamaları</p>
        </div>

        <div className="h-56 w-full flex items-center justify-center my-2">
          {pieData.length === 0 ? (
            <div className="text-xs text-slate-400">Veri bulunamadı</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any, name: any) => [`${val} Araç`, name]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '11px',
                    border: 'none',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 text-[11px]">
          {pieData.map((item) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-slate-600 truncate">{item.name}:</span>
              <span className="font-bold text-slate-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
