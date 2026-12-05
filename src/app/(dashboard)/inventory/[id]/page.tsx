import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { canViewFinance } from '@/lib/rbac';
import { getProductById } from '@/actions/inventory';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { BackButton } from '@/components/ui/BackButton';
import {
  Package,
  ArrowLeft,
  Barcode,
  MapPin,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  AlertTriangle,
  Wrench,
  Trash2,
  Settings,
} from 'lucide-react';

const movementTypeLabels: Record<string, { label: string; icon: any; color: string }> = {
  PURCHASE: { label: 'Alış / Giriş', icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50' },
  SALE: { label: 'Satış', icon: TrendingDown, color: 'text-rose-600 bg-rose-50' },
  SERVICE_USAGE: { label: 'İş Emri Kullanımı', icon: Wrench, color: 'text-blue-600 bg-blue-50' },
  RETURN: { label: 'İade', icon: RotateCcw, color: 'text-amber-600 bg-amber-50' },
  ADJUSTMENT: { label: 'Sayım Düzeltme', icon: Settings, color: 'text-purple-600 bg-purple-50' },
  DAMAGE: { label: 'Fire / Hasar', icon: Trash2, color: 'text-slate-600 bg-slate-100' },
  TRANSFER: { label: 'Transfer', icon: Package, color: 'text-cyan-600 bg-cyan-50' },
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getSession(),
    params,
  ]);
  const product = await getProductById(resolvedParams.id);

  if (!product) {
    notFound();
  }

  const showFinance = canViewFinance(session?.role);
  const isCritical = Number(product.currentStock) <= Number(product.minStock);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton
            fallbackUrl="/inventory"
            className="p-2 hover:bg-slate-100 rounded-lg"
            iconClassName="h-5 w-5 text-slate-600"
          />
          <div>
            <h1 className="text-xl font-black text-slate-900">{product.name}</h1>
            <p className="text-sm text-slate-500 font-mono">{product.sku}</p>
          </div>
        </div>
        <BackButton
          fallbackUrl="/inventory"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold border-none"
          iconClassName="h-4 w-4 text-white"
        >
          <span>Listeye Dön</span>
        </BackButton>
      </div>

      {/* Product Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Stock Card */}
        <div className={`p-5 rounded-xl border-2 ${isCritical ? 'border-rose-300 bg-rose-50' : 'border-emerald-300 bg-emerald-50'}`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-600">Mevcut Stok</span>
            {isCritical && <AlertTriangle className="h-5 w-5 text-rose-500" />}
          </div>
          <p className={`text-3xl font-black mt-2 ${isCritical ? 'text-rose-700' : 'text-emerald-700'}`}>
            {Number(product.currentStock)} {product.unit}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Kritik Seviye: {Number(product.minStock)} {product.unit}
          </p>
        </div>

        {/* Price Card */}
        <div className="p-5 rounded-xl border border-slate-200 bg-white">
          <span className="text-sm font-bold text-slate-600">Fiyatlar</span>
          <div className="mt-2 space-y-1">
            <p className="text-lg font-black text-slate-900">
              Satış: {formatCurrency(product.salePrice)}
            </p>
            {showFinance && (
              <p className="text-sm text-slate-500">
                Alış: {formatCurrency(product.purchasePrice)}
              </p>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-2">KDV: %{Number(product.taxRate)}</p>
        </div>

        {/* Info Card */}
        <div className="p-5 rounded-xl border border-slate-200 bg-white">
          <span className="text-sm font-bold text-slate-600">Detaylar</span>
          <div className="mt-2 space-y-2 text-sm">
            {product.barcode && (
              <div className="flex items-center gap-2 text-slate-600">
                <Barcode className="h-4 w-4" />
                <span className="font-mono">{product.barcode}</span>
              </div>
            )}
            {product.shelf && (
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="h-4 w-4" />
                <span className="font-mono">{product.shelf}</span>
              </div>
            )}
            {product.brand && (
              <p className="text-slate-600">Marka: <span className="font-semibold">{product.brand}</span></p>
            )}
            {product.category && (
              <p className="text-slate-600">Kategori: <span className="font-semibold">{product.category.name}</span></p>
            )}
          </div>
        </div>
      </div>

      {/* Stock Movements */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">Stok Hareket Geçmişi</h2>
          <p className="text-xs text-slate-500">Son 50 hareket gösteriliyor</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs uppercase">
                <th className="py-3 px-4 text-left">Tarih</th>
                <th className="py-3 px-4 text-left">Hareket Tipi</th>
                <th className="py-3 px-4 text-right">Miktar</th>
                {showFinance && <th className="py-3 px-4 text-right">Birim Maliyet</th>}
                <th className="py-3 px-4 text-left">Açıklama</th>
                <th className="py-3 px-4 text-left">İşlemi Yapan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {product.stockMovements && product.stockMovements.length > 0 ? (
                product.stockMovements.map((movement: any) => {
                  const typeInfo = movementTypeLabels[movement.type] || {
                    label: movement.type,
                    icon: Package,
                    color: 'text-slate-600 bg-slate-100',
                  };
                  const Icon = typeInfo.icon;
                  const isIncrease =
                    ['PURCHASE', 'RETURN'].includes(movement.type) ||
                    (movement.type === 'ADJUSTMENT' && (!movement.note || !movement.note.includes('-')));

                  return (
                    <tr key={movement.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 text-slate-600 text-xs">
                        {formatDateTime(movement.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${typeInfo.color}`}>
                          <Icon className="h-3.5 w-3.5" />
                          {typeInfo.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold">
                        <span className={isIncrease ? 'text-emerald-600' : 'text-rose-600'}>
                          {isIncrease ? '+' : '-'}{Number(movement.quantity)} {product.unit}
                        </span>
                      </td>
                      {showFinance && (
                        <td className="py-3 px-4 text-right font-mono text-slate-600">
                          {movement.unitCost ? formatCurrency(movement.unitCost) : '-'}
                        </td>
                      )}
                      <td className="py-3 px-4 text-slate-600 text-xs max-w-xs truncate">
                        {movement.note || '-'}
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-xs">
                        {movement.createdBy?.name || '-'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={showFinance ? 6 : 5} className="py-12 text-center text-slate-400">
                    Henüz stok hareketi bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Description */}
      {product.description && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-700 mb-2">Açıklama / Uyumlu Modeller</h3>
          <p className="text-sm text-slate-600">{product.description}</p>
        </div>
      )}
    </div>
  );
}
