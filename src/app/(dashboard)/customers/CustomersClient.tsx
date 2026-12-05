'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Users, Search, PlusCircle, Phone, Mail, Car, ChevronRight, Loader2, AlertCircle, Wallet, ClipboardList } from 'lucide-react';
import { createCustomer, deleteCustomer } from '@/actions/customer';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';

interface CustomersClientProps {
  initialCustomers: any[];
  initialSearch?: string;
  userRole?: string;
}

export default function CustomersClient({ initialCustomers, initialSearch = '', userRole }: CustomersClientProps) {
  const router = useRouter();
  const showFinance = canViewFinance(userRole);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [filterDebtOnly, setFilterDebtOnly] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debtors = useMemo(() => {
    return initialCustomers.filter((c) => Number(c.balance) > 0);
  }, [initialCustomers]);

  const totalDebt = useMemo(() => {
    return debtors.reduce((acc, c) => acc + Number(c.balance || 0), 0);
  }, [debtors]);

  const displayedCustomers = useMemo(() => {
    if (filterDebtOnly) {
      return [...debtors].sort((a, b) => Number(b.balance) - Number(a.balance));
    }
    return initialCustomers;
  }, [initialCustomers, debtors, filterDebtOnly]);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [notes, setNotes] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/customers?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createCustomer({
      firstName,
      lastName,
      phone,
      email,
      address,
      taxNumber,
      notes,
    });

    if (res.success) {
      setIsCreateOpen(false);
      // Reset form
      setFirstName('');
      setLastName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setTaxNumber('');
      setNotes('');
      router.refresh();
    } else {
      setError(res.error || 'Müşteri oluşturulurken bir hata oluştu.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-600" />
            Müşteri Yönetimi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kayıtlı müşteriler, cari bakiye durumları ve araç geçmişleri.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Yeni Müşteri Ekle</span>
        </button>
      </div>

      {/* Quick Filter Tabs & Summary */}
      {showFinance && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setFilterDebtOnly(false)}
            className={`p-4 rounded-xl border text-left transition-all ${
              !filterDebtOnly
                ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-500/20 shadow-xs'
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Tüm Müşteriler</span>
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{initialCustomers.length}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Tüm kayıtlı müşteri portföyü</p>
          </button>

          <button
            type="button"
            onClick={() => setFilterDebtOnly(true)}
            className={`p-4 rounded-xl border text-left transition-all ${
              filterDebtOnly
                ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500/30 shadow-xs'
                : 'bg-white border-slate-200 hover:border-rose-200 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                Borcu Olan Müşteriler
              </span>
              <Wallet className="h-4 w-4 text-rose-600" />
            </div>
            <p className="text-2xl font-black text-rose-600 mt-2">{debtors.length}</p>
            <p className="text-[11px] font-bold text-rose-700 mt-0.5">
              Toplam Bekleyen Alacak: {formatCurrency(totalDebt)}
            </p>
          </button>
        </div>
      )}

      {/* Filter notice if active */}
      {filterDebtOnly && (
        <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-rose-900 font-medium">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>
              Şu anda sadece açık borcu (cari bakiyesi) bulunan <strong>{debtors.length}</strong> müşteri listeleniyor. Toplam alacak:{' '}
              <strong className="font-mono text-rose-700">{formatCurrency(totalDebt)}</strong>
            </span>
          </div>
          <button
            onClick={() => setFilterDebtOnly(false)}
            className="text-xs text-rose-700 hover:text-rose-900 font-bold underline shrink-0 ml-2"
          >
            Tümünü Göster
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Müşteri adı, soyadı, telefon, e-posta veya vergi numarası ile arayın..."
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
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                router.push('/customers');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Temizle
            </button>
          )}
        </form>
      </div>

      {/* Customers Table & Mobile Cards */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Mobile Customer Cards (Screens < md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {displayedCustomers.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              {filterDebtOnly
                ? 'Açık borcu olan müşteri bulunmuyor.'
                : 'Kriterlere uygun müşteri bulunamadı.'}
            </div>
          ) : (
            displayedCustomers.map((c) => (
              <div key={c.id} className="p-4 space-y-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/customers/${c.id}`}
                      className="font-bold text-sm text-slate-900 hover:text-blue-600 block"
                    >
                      {c.firstName} {c.lastName}
                    </Link>
                    {c.taxNumber && (
                      <span className="text-[10px] text-slate-400 font-mono">TC/VN: {c.taxNumber}</span>
                    )}
                  </div>
                  {showFinance && (
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-400 block">Cari Bakiye</span>
                      <span
                        className={`text-xs font-mono font-bold ${
                          Number(c.balance) > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {formatCurrency(c.balance)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">
                      <Car className="h-3 w-3 text-slate-500" />
                      {c.vehicleCount} Araç
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">
                      <ClipboardList className="h-3 w-3 text-slate-500" />
                      {c.workOrderCount} İş
                    </span>
                  </div>

                  <a
                    href={`tel:${c.phone}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition-colors"
                  >
                    <Phone className="h-3 w-3" />
                    <span>{c.phone}</span>
                  </a>
                </div>

                <Link
                  href={`/customers/${c.id}`}
                  className="w-full py-2 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg font-bold text-slate-700 text-xs flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Müşteri Detayını İncele</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (Screens >= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Müşteri Adı</th>
                <th className="py-3.5 px-4">İletişim</th>
                <th className="py-3.5 px-4 text-center">Kayıtlı Araç</th>
                <th className="py-3.5 px-4 text-center">İş Emri</th>
                {showFinance && <th className="py-3.5 px-4 text-right">Açık Cari Bakiye</th>}
                <th className="py-3.5 px-4 text-center">Kayıt Tarihi</th>
                <th className="py-3.5 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedCustomers.length === 0 ? (
                <tr>
                  <td colSpan={showFinance ? 7 : 6} className="py-12 text-center text-slate-400">
                    {filterDebtOnly
                      ? 'Açık borcu olan müşteri bulunmuyor.'
                      : 'Kriterlere uygun müşteri bulunamadı.'}
                  </td>
                </tr>
              ) : (
                displayedCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-blue-50/40 transition-colors group">
                    <td className="py-3.5 px-4">
                      <Link href={`/customers/${c.id}`} className="font-bold text-slate-900 group-hover:text-blue-600 block">
                        {c.firstName} {c.lastName}
                      </Link>
                      {c.taxNumber && (
                        <span className="text-[10px] text-slate-400 font-mono">TC/VN: {c.taxNumber}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 space-y-0.5">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span>{c.phone}</span>
                      </div>
                      {c.email && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Mail className="h-3 w-3 text-slate-400" />
                          <span>{c.email}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px]">
                        <Car className="h-3 w-3 text-slate-500" />
                        {c.vehicleCount}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-700">
                      {c.workOrderCount}
                    </td>
                    {showFinance && (
                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        <span className={c.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                          {formatCurrency(c.balance)}
                        </span>
                      </td>
                    )}
                    <td className="py-3.5 px-4 text-center text-slate-400">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/customers/${c.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg font-semibold text-slate-700 transition-colors"
                      >
                        <span>Detay</span>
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

      {/* New Customer Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Yeni Müşteri Oluştur"
        description="Oto servis sistemine yeni bir müşteri kartı tanımlayın."
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Ad *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Örn: Ahmet"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Soyad *</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Örn: Yılmaz"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Telefon Numarası *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Örn: 0532 111 2233"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">E-Posta</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Örn: ahmet@example.com"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">TC Kimlik / Vergi No</label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="Fatura için TC veya Vergi No"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Adres</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="İlçe / İl veya açık adres"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Müşteri Notu</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Özel istekler, indirim anlaşması veya müşteri hakkında notlar..."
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
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Müşteriyi Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
