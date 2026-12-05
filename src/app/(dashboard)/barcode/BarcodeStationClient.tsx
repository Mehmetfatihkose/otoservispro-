'use client';

import React, { useState } from 'react';
import {
  Barcode,
  Search,
  CheckCircle,
  AlertTriangle,
  Printer,
  Package,
  PlusCircle,
  Trash2,
  Boxes,
  ArrowRight,
} from 'lucide-react';
import { BarcodeScannerListener } from '@/components/barcode/BarcodeScannerListener';
import { BarcodeLabel } from '@/components/barcode/BarcodeLabel';
import { formatCurrency } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';

export default function BarcodeStationClient({
  products,
  userRole,
}: {
  products: any[];
  userRole?: string;
}) {
  const showFinance = canViewFinance(userRole);
  const [scannedItems, setScannedItems] = useState<Array<{ product: any; count: number; scannedAt: Date }>>([]);
  const [selectedForLabel, setSelectedForLabel] = useState<any>(products[0] || null);

  const handleProductFound = (product: any) => {
    setScannedItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, count: item.count + 1, scannedAt: new Date() }
            : item
        );
      }
      return [{ product, count: 1, scannedAt: new Date() }, ...prev];
    });
  };

  const handleRemove = (id: string) => {
    setScannedItems((prev) => prev.filter((item) => item.product.id !== id));
  };

  const handleClear = () => {
    setScannedItems([]);
  };

  const totalScannedValue = scannedItems.reduce(
    (acc, item) => acc + Number(item.product.salePrice) * item.count,
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Barcode className="h-6 w-6 text-blue-600" />
          USB Barkod Okuma & Etiket İstasyonu
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          USB veya Bluetooth barkod okuyucu tabancaları ile anında ürün tanıma, hızlı sayım ve etiket basımı.
        </p>
      </div>

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Scanner Input & Scanned Items List */}
        <div className="lg:col-span-2 space-y-6">
          <BarcodeScannerListener onProductFound={handleProductFound} />

          {/* Scanned Items Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Boxes className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Okutulan Ürünler Listesi ({scannedItems.length})
                </h3>
              </div>

              {scannedItems.length > 0 && (
                <button
                  onClick={handleClear}
                  className="text-xs font-bold text-rose-600 hover:underline"
                >
                  Listeyi Temizle
                </button>
              )}
            </div>

            {/* Mobile Scanned Items Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {scannedItems.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  Henüz barkod okutulmadı. Barkod okuyucuyu bilgisayara takıp tetiğe basın.
                </div>
              ) : (
                scannedItems.map((item) => (
                  <div key={item.product.id} className="p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs">{item.product.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5 font-mono text-[10px] text-slate-500">
                          <span className="font-semibold text-slate-700">{item.product.sku}</span>
                          {item.product.barcode && <span>• {item.product.barcode}</span>}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemove(item.product.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                        title="Kaldır"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Adet:</span>
                        <span className="bg-blue-50 text-blue-600 font-mono font-black text-xs px-2 py-0.5 rounded">
                          {item.count}
                        </span>
                      </div>
                      {showFinance && (
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Toplam</span>
                          <span className="font-mono font-black text-slate-900 text-xs">
                            {formatCurrency(Number(item.product.salePrice) * item.count)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase">
                    <th className="py-3 px-4">Ürün Adı</th>
                    <th className="py-3 px-4">SKU / Barkod</th>
                    <th className="py-3 px-4 text-center">Okutulan Adet</th>
                    {showFinance && (
                      <>
                        <th className="py-3 px-4 text-right">Birim Fiyat</th>
                        <th className="py-3 px-4 text-right">Toplam</th>
                      </>
                    )}
                    <th className="py-3 px-4 text-center w-12">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scannedItems.length === 0 ? (
                    <tr>
                      <td colSpan={showFinance ? 6 : 4} className="py-12 text-center text-slate-400">
                        Henüz barkod okutulmadı. Barkod okuyucuyu bilgisayara takıp tetiğe basın.
                      </td>
                    </tr>
                  ) : (
                    scannedItems.map((item) => (
                      <tr key={item.product.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {item.product.name}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <span className="font-bold text-slate-800">{item.product.sku}</span>
                          {item.product.barcode && (
                            <span className="text-[10px] text-slate-400 block">{item.product.barcode}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-black text-sm text-blue-600">
                          {item.count}
                        </td>
                        {showFinance && (
                          <>
                            <td className="py-3 px-4 text-right font-mono text-slate-700">
                              {formatCurrency(item.product.salePrice)}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-black text-slate-900">
                              {formatCurrency(Number(item.product.salePrice) * item.count)}
                            </td>
                          </>
                        )}
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleRemove(item.product.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {scannedItems.length > 0 && (
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="font-bold text-xs text-slate-700">
                  {showFinance ? 'Okutulan Toplam Değer:' : 'Okutulan Toplam Parça Sayısı:'}
                </span>
                <span className="font-mono font-black text-base text-slate-900">
                  {showFinance
                    ? formatCurrency(totalScannedValue)
                    : `${scannedItems.reduce((acc, i) => acc + i.count, 0)} Adet`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Barcode Label Generator */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between text-xs space-y-4">
          <div>
            <div className="border-b border-slate-100 pb-2.5 mb-3 flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Printer className="h-4 w-4 text-blue-600" />
                Etiket Yazdırma Önizleme
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Etiket Basılacak Parça</label>
              <select
                value={selectedForLabel?.id || ''}
                onChange={(e) => {
                  const p = products.find((x) => x.id === e.target.value);
                  setSelectedForLabel(p);
                }}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>

            {selectedForLabel && (
              <div className="mt-4 flex justify-center p-4 bg-slate-50 rounded-xl border border-slate-200">
                <BarcodeLabel
                  value={selectedForLabel.barcode || selectedForLabel.sku}
                  productName={selectedForLabel.name}
                  sku={selectedForLabel.sku}
                  price={Number(selectedForLabel.salePrice)}
                />
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <button
              onClick={() => window.print()}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <Printer className="h-4 w-4" />
              <span>Etiketi Yazdır</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
