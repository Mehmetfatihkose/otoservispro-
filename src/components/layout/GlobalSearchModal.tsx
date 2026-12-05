'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Car, Users, ClipboardList, Package, ArrowRight, Loader2 } from 'lucide-react';
import { searchGlobal, SearchResultItem } from '@/actions/globalSearch';
import { cn } from '@/lib/utils';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  // Listen for Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchGlobal(query);
        setResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelect = (link: string) => {
    onClose();
    router.push(link);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'VEHICLE':
        return <Car className="h-4 w-4 text-emerald-600" />;
      case 'CUSTOMER':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'WORK_ORDER':
        return <ClipboardList className="h-4 w-4 text-purple-600" />;
      case 'PRODUCT':
        return <Package className="h-4 w-4 text-amber-600" />;
      default:
        return <Search className="h-4 w-4 text-slate-500" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'VEHICLE':
        return 'Araç';
      case 'CUSTOMER':
        return 'Müşteri';
      case 'WORK_ORDER':
        return 'İş Emri';
      case 'PRODUCT':
        return 'Yedek Parça';
      default:
        return 'Kayıt';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-950/60 backdrop-blur-xs cursor-pointer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 bg-white">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Plaka (örn: 34 SK 4120), VIN, Müşteri Adı, Tel, İş Emri No, SKU veya Barkod ara..."
            className="w-full px-3 py-1 text-sm bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
          />
          {loading && <Loader2 className="h-4 w-4 text-blue-600 animate-spin mr-2" />}
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-96 overflow-y-auto p-2">
          {query.trim().length < 2 && (
            <div className="py-8 text-center text-xs text-slate-400">
              Aramak istediğiniz anahtar kelimeyi yazın (en az 2 karakter).
              <div className="mt-2 flex justify-center gap-2">
                <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-mono text-slate-600">Plaka: 34 SK 4120</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-mono text-slate-600">İş Emri: WO-2026</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-mono text-slate-600">Barkod: 8690123...</span>
              </div>
            </div>
          )}

          {query.trim().length >= 2 && !loading && results.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-500">
              &quot;{query}&quot; için eşleşen kayıt bulunamadı.
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-1">
              {results.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleSelect(item.link)}
                  className="w-full flex items-center justify-between p-3 rounded-lg text-left hover:bg-blue-50/70 border border-transparent hover:border-blue-100 transition-colors group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 group-hover:bg-white transition-colors">
                      {getIcon(item.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {getTypeLabel(item.type)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-blue-600 transition-transform group-hover:translate-x-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Klavye Kısayolu: <kbd className="bg-white border rounded px-1.5 py-0.5 font-mono text-slate-600">ESC</kbd> ile kapat</span>
          <span>Sonuçlara tıklayarak detayına gidin</span>
        </div>
      </div>
    </div>
  );
}
