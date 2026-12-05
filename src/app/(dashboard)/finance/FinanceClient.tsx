'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Wallet,
  Search,
  PlusCircle,
  MinusCircle,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  AlertCircle,
  FileDown,
  Building2,
  CreditCard,
  Banknote,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { createFinancialTransaction } from '@/actions/finance';
import { PaymentMethodBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { FinanceType, PaymentMethod } from '@/types';
import {
  calculateFinanceAnalytics,
  exportComprehensiveFinanceExcel,
  PeriodStats,
} from '@/lib/financeAnalytics';

interface FinanceClientProps {
  transactions: any[];
  summary: {
    vaultBalance: number;
    todayIncome: number;
    weekIncome: number;
    monthIncome: number;
    monthExpense: number;
    monthNetProfit: number;
    yearIncome: number;
    yearExpense: number;
  };
  currentType?: FinanceType;
  currentCategory?: string;
  currentSearch?: string;
}

type PeriodTab = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'allTime';

export default function FinanceClient({
  transactions,
  summary,
  currentType,
  currentCategory = 'ALL',
  currentSearch = '',
}: FinanceClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(currentSearch);
  const [type, setType] = useState<string>(currentType || 'ALL');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodTab>('monthly');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [txType, setTxType] = useState<FinanceType>(FinanceType.EXPENSE);
  const [txCategory, setTxCategory] = useState('Yedek Parça Alımı');
  const [txAmount, setTxAmount] = useState<number | ''>('');
  const [txPaymentMethod, setTxPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [txDescription, setTxDescription] = useState('');

  // Compute analytics dynamically
  const analytics = useMemo(() => calculateFinanceAnalytics(transactions), [transactions]);
  const activeStats: PeriodStats = analytics.periods[selectedPeriod];

  const openModalWithType = (selectedType: FinanceType) => {
    setTxType(selectedType);
    setTxCategory(selectedType === FinanceType.INCOME ? 'Servis Tahsilatı' : 'Yedek Parça Alımı');
    setIsCreateOpen(true);
  };

  const handleFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (type !== 'ALL') params.set('type', type);
    router.push(`/finance?${params.toString()}`);
  };

  const handleExportExcel = () => {
    exportComprehensiveFinanceExcel(transactions, {
      companyName: 'OTO SERVİS PRO - KASA & FİNANSAL RAPOR',
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createFinancialTransaction({
      type: txType,
      category: txCategory,
      amount: Number(txAmount),
      paymentMethod: txPaymentMethod,
      description: txDescription,
    });

    if (res.success) {
      setIsCreateOpen(false);
      setTxAmount('');
      setTxDescription('');
      router.refresh();
    } else {
      setError(res.error || 'Finansal hareket eklenirken hata oluştu.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Quick Add Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Wallet className="h-6 w-6 text-emerald-600" />
            Kasa, Banka & Finansal Rapor Merkezi
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            İBAN (Banka), Kredi Kartı (POS) ve Nakit kasa hareketlerini günlük, haftalık, aylık ve yıllık kontrol edin.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
            title="Dönemsel, İBAN, Kart, Nakit ve detay dökümlü Excel indir"
          >
            <FileDown className="h-4 w-4" />
            <span>📊 Excel Raporu İndir</span>
          </button>
          <button
            onClick={() => openModalWithType(FinanceType.INCOME)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>+ Gelir / Tahsilat Ekle</span>
          </button>
          <button
            onClick={() => openModalWithType(FinanceType.EXPENSE)}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <MinusCircle className="h-4 w-4" />
            <span>- Gider / Masraf Ekle</span>
          </button>
        </div>
      </div>

      {/* Period Selection Bar (Günlük, Haftalık, Aylık, Yıllık, Genel) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <Calendar className="h-4 w-4 text-blue-600" />
          <span>Finansal Kontrol Dönemi:</span>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
          <button
            onClick={() => setSelectedPeriod('daily')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedPeriod === 'daily'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ☀️ Bugün (Günlük)
          </button>
          <button
            onClick={() => setSelectedPeriod('weekly')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedPeriod === 'weekly'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            📅 Bu Hafta (Haftalık)
          </button>
          <button
            onClick={() => setSelectedPeriod('monthly')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedPeriod === 'monthly'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🗓️ Bu Ay (Aylık)
          </button>
          <button
            onClick={() => setSelectedPeriod('yearly')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedPeriod === 'yearly'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            📈 Bu Yıl (Yıllık)
          </button>
          <button
            onClick={() => setSelectedPeriod('allTime')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all col-span-2 sm:col-span-1 ${
              selectedPeriod === 'allTime'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🌐 Tüm Zamanlar (Genel)
          </button>
        </div>
      </div>

      {/* 4 Cards: Net Kasa, İBAN (Banka), Kredi/Banka Kartı, Nakit Kasa */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Net Overall for Selected Period */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">{activeStats.label} Net</span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-800 text-slate-300 rounded">
                {activeStats.count} İşlem
              </span>
            </div>
            <div
              className={`text-2xl font-black font-mono ${
                activeStats.net >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatCurrency(activeStats.net)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-emerald-400 font-bold">Gelir: +{formatCurrency(activeStats.income)}</span>
            <span className="text-rose-400 font-bold">Gider: -{formatCurrency(activeStats.expense)}</span>
          </div>
        </div>

        {/* 2. İBAN / Havale / EFT (Banka) */}
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-700 flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                İBAN / Havale / EFT
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded">
                Banka
              </span>
            </div>
            <div
              className={`text-2xl font-black font-mono ${
                activeStats.bankTransfer.net >= 0 ? 'text-blue-600' : 'text-rose-600'
              }`}
            >
              {formatCurrency(activeStats.bankTransfer.net)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-emerald-600 font-semibold">Gelen: +{formatCurrency(activeStats.bankTransfer.in)}</span>
            <span className="text-rose-600 font-semibold">Giden: -{formatCurrency(activeStats.bankTransfer.out)}</span>
          </div>
        </div>

        {/* 3. Kredi Kartı & POS */}
        <div className="bg-white rounded-2xl border border-purple-100 p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-700 flex items-center gap-1">
                <CreditCard className="h-3.5 w-3.5" />
                POS / Kredi Kartı
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-purple-50 text-purple-700 rounded">
                Kart
              </span>
            </div>
            <div
              className={`text-2xl font-black font-mono ${
                activeStats.card.net >= 0 ? 'text-purple-600' : 'text-rose-600'
              }`}
            >
              {formatCurrency(activeStats.card.net)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-emerald-600 font-semibold">Çekilen: +{formatCurrency(activeStats.card.in)}</span>
            <span className="text-rose-600 font-semibold">Gider: -{formatCurrency(activeStats.card.out)}</span>
          </div>
        </div>

        {/* 4. Nakit Kasa */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                <Banknote className="h-3.5 w-3.5" />
                Nakit Kasa
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded">
                Elden
              </span>
            </div>
            <div
              className={`text-2xl font-black font-mono ${
                activeStats.cash.net >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {formatCurrency(activeStats.cash.net)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-emerald-600 font-semibold">Giriş: +{formatCurrency(activeStats.cash.in)}</span>
            <span className="text-rose-600 font-semibold">Çıkış: -{formatCurrency(activeStats.cash.out)}</span>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Filter Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <form onSubmit={handleFilter} className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Açıklama veya kategori ara..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold"
            >
              Ara
            </button>
          </form>

          <div className="flex items-center gap-1 font-bold">
            <button
              onClick={() => {
                setType('ALL');
                router.push('/finance');
              }}
              className={`px-3 py-1.5 rounded-lg ${
                type === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tümü
            </button>
            <button
              onClick={() => {
                setType('INCOME');
                router.push('/finance?type=INCOME');
              }}
              className={`px-3 py-1.5 rounded-lg ${
                type === 'INCOME' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Sadece Gelirler
            </button>
            <button
              onClick={() => {
                setType('EXPENSE');
                router.push('/finance?type=EXPENSE');
              }}
              className={`px-3 py-1.5 rounded-lg ${
                type === 'EXPENSE' ? 'bg-rose-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Sadece Giderler
            </button>
          </div>
        </div>

        {/* Mobile Transactions Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {transactions.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              Henüz kayıtlı bir kasa hareketi bulunamadı.
            </div>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 text-xs block">{tx.category}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatDate(tx.createdAt, 'dd.MM.yyyy HH:mm')}
                    </span>
                  </div>
                  <span
                    className={`font-mono font-black text-sm ${
                      tx.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'INCOME' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </span>
                </div>

                {tx.description && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg">
                    {tx.description}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  {tx.type === 'INCOME' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      <ArrowUpRight className="h-3 w-3" /> Gelir
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                      <ArrowDownRight className="h-3 w-3" /> Gider
                    </span>
                  )}
                  <PaymentMethodBadge method={tx.paymentMethod} />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Table (Desktop) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase">
                <th className="py-3 px-4">Tarih</th>
                <th className="py-3 px-4">Tür</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Açıklama</th>
                <th className="py-3 px-4 text-center">Ödeme Şekli</th>
                <th className="py-3 px-4 text-right">Tutar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Henüz kayıtlı bir kasa hareketi bulunamadı.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-slate-500 font-mono">
                      {formatDate(tx.createdAt, 'dd.MM.yyyy HH:mm')}
                    </td>
                    <td className="py-3 px-4">
                      {tx.type === 'INCOME' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          <ArrowUpRight className="h-3 w-3" /> Gelir
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                          <ArrowDownRight className="h-3 w-3" /> Gider
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{tx.category}</td>
                    <td className="py-3 px-4 text-slate-600">{tx.description || '-'}</td>
                    <td className="py-3 px-4 text-center">
                      <PaymentMethodBadge method={tx.paymentMethod} />
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-black text-sm ${
                        tx.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.type === 'INCOME' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title={txType === FinanceType.INCOME ? 'Kasaya Gelir / Tahsilat Ekle' : 'Kasadan Masraf / Gider Ekle'}
        maxWidth="md"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-bold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Kategori *</label>
            <select
              value={txCategory}
              onChange={(e) => setTxCategory(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none bg-white font-semibold"
            >
              {txType === FinanceType.INCOME ? (
                <>
                  <option value="Servis Tahsilatı">Servis Tahsilatı</option>
                  <option value="Yedek Parça Satışı">Yedek Parça Satışı</option>
                  <option value="Ekspertiz Ücreti">Ekspertiz Ücreti</option>
                  <option value="Diğer Gelir">Diğer Gelir</option>
                </>
              ) : (
                <>
                  <option value="Yedek Parça Alımı">Yedek Parça Alımı</option>
                  <option value="Personel Maaşı">Personel Maaşı</option>
                  <option value="Dükkan Kirası">Dükkan Kirası</option>
                  <option value="Elektrik / Su / Doğalgaz">Elektrik / Su / Doğalgaz</option>
                  <option value="Yemek / Çay Masrafı">Yemek / Çay Masrafı</option>
                  <option value="Vergi / Muhasebe">Vergi / Muhasebe</option>
                  <option value="Diğer Gider">Diğer Gider</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Tutar (₺) *</label>
            <input
              type="number"
              step="0.01"
              required
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value ? Number(e.target.value) : '')}
              placeholder="0.00"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none font-mono text-base font-bold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ödeme Şekli *</label>
            <select
              value={txPaymentMethod}
              onChange={(e) => setTxPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none bg-white font-semibold"
            >
              <option value={PaymentMethod.CASH}>Nakit (Kasa)</option>
              <option value={PaymentMethod.CREDIT_CARD}>Kredi Kartı (POS)</option>
              <option value={PaymentMethod.BANK_TRANSFER}>Banka Havale / EFT</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama</label>
            <input
              type="text"
              value={txDescription}
              onChange={(e) => setTxDescription(e.target.value)}
              placeholder="Örn: Bosch balata toptan alımı"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none"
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
              className={`px-5 py-2 text-white font-bold rounded-lg ${
                txType === FinanceType.INCOME
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {loading ? 'Kaydediliyor...' : 'Kasaya Kaydet'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
