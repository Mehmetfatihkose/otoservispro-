'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Barcode, Search, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface BarcodeScannerListenerProps {
  onProductFound: (product: any) => void;
  autoFocus?: boolean;
  placeholder?: string;
}

export function BarcodeScannerListener({
  onProductFound,
  autoFocus = true,
  placeholder = 'Barkod okutun veya SKU yazıp Enter’a basın...',
}: BarcodeScannerListenerProps) {
  const [barcodeInput, setBarcodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  const handleLookup = async (codeToSearch?: string) => {
    const code = (codeToSearch || barcodeInput).trim();
    if (!code) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/barcode/lookup?code=${encodeURIComponent(code)}`);
      const data = await res.json();

      if (res.ok && data.found && data.product) {
        setLastScanned(`${data.product.name} (${data.product.sku})`);
        onProductFound(data.product);
        setBarcodeInput('');
      } else {
        setError(`"${code}" barkoduna/koduna ait ürün bulunamadı.`);
      }
    } catch (err) {
      console.error(err);
      setError('Barkod sorgulanırken sunucu hatası oluştu.');
    } finally {
      setLoading(false);
      if (autoFocus) {
        inputRef.current?.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleLookup();
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <Barcode className="h-5 w-5 text-blue-600" />
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          USB Barkod Okuyucu / Hızlı Arama
        </h4>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-lg text-sm font-mono outline-none transition-all"
          />
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
        </div>

        <button
          type="button"
          onClick={() => handleLookup()}
          disabled={loading || !barcodeInput.trim()}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-2 shrink-0"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Barcode className="h-4 w-4" />}
          <span>Sorgula</span>
        </button>
      </div>

      {error && (
        <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg animate-in fade-in">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {lastScanned && !error && (
        <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg animate-in fade-in">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>Son Eklenen: {lastScanned}</span>
        </div>
      )}
    </div>
  );
}
