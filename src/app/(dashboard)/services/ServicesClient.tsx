'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Wrench,
  Search,
  PlusCircle,
  Clock,
  Trash2,
  Edit,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { createService, updateService, deleteService } from '@/actions/service';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency } from '@/lib/formatters';

interface ServicesClientProps {
  initialServices: any[];
  initialSearch?: string;
}

export default function ServicesClient({ initialServices, initialSearch = '' }: ServicesClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [defaultPrice, setDefaultPrice] = useState<number | ''>('');
  const [taxRate, setTaxRate] = useState(20);
  const [standardDurationMinutes, setStandardDurationMinutes] = useState<number | ''>(60);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/services?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let res;
    if (editingService) {
      res = await updateService(editingService.id, {
        name,
        code: code || undefined,
        category: category || undefined,
        description: description || undefined,
        defaultPrice: Number(defaultPrice),
        taxRate: Number(taxRate),
        standardDurationMinutes: standardDurationMinutes ? Number(standardDurationMinutes) : 60,
      });
    } else {
      res = await createService({
        name,
        code: code || undefined,
        category: category || undefined,
        description: description || undefined,
        defaultPrice: Number(defaultPrice),
        taxRate: Number(taxRate),
        standardDurationMinutes: standardDurationMinutes ? Number(standardDurationMinutes) : 60,
      });
    }

    if (res.success) {
      setIsCreateOpen(false);
      setEditingService(null);
      setName('');
      setCode('');
      setCategory('');
      setDescription('');
      setDefaultPrice('');
      router.refresh();
    } else {
      setError(res.error || 'Hizmet kaydedilirken hata oluştu.');
    }
    setLoading(false);
  };

  const openEdit = (s: any) => {
    setEditingService(s);
    setName(s.name);
    setCode(s.code || '');
    setCategory(s.category || '');
    setDescription(s.description || '');
    setDefaultPrice(Number(s.defaultPrice));
    setTaxRate(Number(s.taxRate || 20));
    setStandardDurationMinutes(s.standardDurationMinutes || 60);
    setIsCreateOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu hizmeti silmek istediğinize emin misiniz?')) return;
    setLoading(true);
    const res = await deleteService(id);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || 'Hizmet silinemedi.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Wrench className="h-6 w-6 text-blue-600" />
            Hizmet & Standart İşçilik Kataloğu
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Oto tamir, periyodik bakım, fren, motor ve elektrik standart işçilik tanımları.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingService(null);
            setName('');
            setCode('');
            setCategory('');
            setDescription('');
            setDefaultPrice('');
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Yeni Hizmet / İşçilik Ekle</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Hizmet adı, kodu, kategori veya açıklama ile arayın..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-lg text-xs outline-none transition-all"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
          >
            Filtrele
          </button>
        </form>
      </div>

      {/* Mobile Services Cards */}
      <div className="md:hidden space-y-3">
        {initialServices.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            Kayıtlı hizmet bulunamadı.
          </div>
        ) : (
          initialServices.map((s) => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm leading-snug">{s.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {s.code && (
                      <span className="bg-slate-100 font-mono font-bold text-slate-700 px-2 py-0.5 rounded text-[10px]">
                        {s.code}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500 font-medium">
                      {s.category || 'Genel'}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Ücret</span>
                  <span className="font-mono font-black text-slate-900 text-sm">
                    {formatCurrency(s.defaultPrice)}
                  </span>
                </div>
              </div>

              {s.description && (
                <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg line-clamp-2">
                  {s.description}
                </p>
              )}

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {s.standardDurationMinutes || 60} Dakika
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(s)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 transition-colors"
                    title="Düzenle"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Services Table (Desktop) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Hizmet Kodu</th>
                <th className="py-3.5 px-4">Hizmet / İşçilik Tanımı</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4 text-center">Standart Süre</th>
                <th className="py-3.5 px-4 text-right">Varsayılan Ücret (₺)</th>
                <th className="py-3.5 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialServices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Kayıtlı hizmet bulunamadı.
                  </td>
                </tr>
              ) : (
                initialServices.map((s) => (
                  <tr key={s.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                      {s.code ? (
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                          {s.code}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{s.name}</div>
                      {s.description && (
                        <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {s.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-600">
                      {s.category || 'Genel'}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {s.standardDurationMinutes || 60} Dk
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                      {formatCurrency(s.defaultPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => openEdit(s)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="Düzenle"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                        title="Sil"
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
      </div>

      {/* Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title={editingService ? 'Hizmeti Düzenle' : 'Yeni Hizmet Tanımla'}
        maxWidth="md"
      >
        <form onSubmit={handleCreateOrUpdate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Hizmet Adı *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: Periyodik Yağ & Filtre Değişimi"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hizmet Kodu</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="SRV-PER-001"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono uppercase"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Kategori</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Periyodik Bakım, Fren vb."
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Varsayılan Fiyat (₺) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={defaultPrice}
                onChange={(e) => setDefaultPrice(e.target.value ? Number(e.target.value) : '')}
                placeholder="0.00"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">KDV Oranı (%)</label>
              <input
                type="number"
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Standart Süre (Dk)</label>
              <input
                type="number"
                value={standardDurationMinutes}
                onChange={(e) => setStandardDurationMinutes(e.target.value ? Number(e.target.value) : '')}
                placeholder="60"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Yapılan işlemlerin detayları..."
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingService ? 'Güncelle' : 'Kaydet'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
