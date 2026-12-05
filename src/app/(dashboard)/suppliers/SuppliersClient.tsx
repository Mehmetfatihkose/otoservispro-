'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Truck,
  Search,
  PlusCircle,
  Phone,
  Mail,
  Wallet,
  Building,
  Loader2,
  AlertCircle,
  Pencil,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { createSupplier, updateSupplier, deleteSupplier, addSupplierPayment } from '@/actions/supplier';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';
import { PaymentMethod } from '@/types';

interface SuppliersClientProps {
  initialSuppliers: any[];
  initialSearch?: string;
  userRole?: string;
}

export default function SuppliersClient({
  initialSuppliers,
  initialSearch = '',
  userRole,
}: SuppliersClientProps) {
  const showFinance = canViewFinance(userRole);
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [taxOffice, setTaxOffice] = useState('');
  const [iban, setIban] = useState('');
  const [notes, setNotes] = useState('');

  // Payment State
  const [payAmount, setPayAmount] = useState<number | ''>('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
  const [payDescription, setPayDescription] = useState('');

  // Edit & Delete State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<any>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingSupplier, setDeletingSupplier] = useState<any>(null);

  const [editCompanyName, setEditCompanyName] = useState('');
  const [editContactName, setEditContactName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editTaxNumber, setEditTaxNumber] = useState('');
  const [editTaxOffice, setEditTaxOffice] = useState('');
  const [editIban, setEditIban] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const openEditModal = (s: any) => {
    setEditingSupplier(s);
    setEditCompanyName(s.companyName || '');
    setEditContactName(s.contactName || '');
    setEditPhone(s.phone || '');
    setEditEmail(s.email || '');
    setEditAddress(s.address || '');
    setEditTaxNumber(s.taxNumber || '');
    setEditTaxOffice(s.taxOffice || '');
    setEditIban(s.iban || '');
    setEditNotes(s.notes || '');
    setError(null);
    setIsEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupplier) return;
    setLoading(true);
    setError(null);

    const res = await updateSupplier(editingSupplier.id, {
      companyName: editCompanyName,
      contactName: editContactName,
      phone: editPhone,
      email: editEmail,
      address: editAddress,
      taxNumber: editTaxNumber,
      taxOffice: editTaxOffice,
      iban: editIban,
      notes: editNotes,
    });

    if (res.success) {
      setIsEditOpen(false);
      setEditingSupplier(null);
      router.refresh();
    } else {
      setError(res.error || 'Tedarikçi güncellenemedi.');
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!deletingSupplier) return;
    setLoading(true);
    setError(null);

    const res = await deleteSupplier(deletingSupplier.id);
    if (res.success) {
      setIsDeleteOpen(false);
      setDeletingSupplier(null);
      router.refresh();
    } else {
      setError(res.error || 'Tedarikçi silinemedi.');
    }
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/suppliers?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createSupplier({
      companyName,
      contactName,
      phone,
      email,
      address,
      taxNumber,
      taxOffice,
      iban,
      notes,
    });

    if (res.success) {
      setIsCreateOpen(false);
      setCompanyName('');
      setContactName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setTaxNumber('');
      setTaxOffice('');
      setIban('');
      router.refresh();
    } else {
      setError(res.error || 'Tedarikçi oluşturulamadı.');
    }
    setLoading(false);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier) return;

    setLoading(true);
    setError(null);

    const res = await addSupplierPayment({
      supplierId: selectedSupplier.id,
      amount: Number(payAmount),
      paymentMethod: payMethod,
      description: payDescription,
    });

    if (res.success) {
      setIsPaymentOpen(false);
      setSelectedSupplier(null);
      setPayAmount('');
      setPayDescription('');
      router.refresh();
    } else {
      setError(res.error || 'Ödeme işlenemedi.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Truck className="h-6 w-6 text-blue-600" />
            Tedarikçi & Cari Hesap Yönetimi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Yedek parça ve malzeme tedarikçileri, alım faturaları ve borç/alacak bakiyeleri.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Yeni Tedarikçi Ekle</span>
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
              placeholder="Firma adı, yetkili, telefon veya vergi numarası ile arayın..."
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

      {/* Mobile Suppliers Cards */}
      <div className="md:hidden space-y-3">
        {initialSuppliers.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            Kayıtlı tedarikçi bulunamadı.
          </div>
        ) : (
          initialSuppliers.map((s) => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm leading-snug">{s.companyName}</h3>
                  {s.contactName && (
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{s.contactName}</p>
                  )}
                </div>
                {showFinance && (
                  <div className="text-right shrink-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Bakiye</span>
                    <span className={`font-mono font-bold text-xs ${Number(s.balance) > 0 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {formatCurrency(s.balance)}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-100">
                <a
                  href={`tel:${s.phone}`}
                  className="flex items-center gap-1.5 text-blue-600 font-medium font-mono hover:underline truncate"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{s.phone}</span>
                </a>
                <div className="text-right text-slate-500">
                  <span className="font-semibold text-slate-700">{s.products?.length || 0}</span> parça tedariği
                </div>
              </div>

              {(s.taxOffice || s.taxNumber || s.iban) && (
                <div className="bg-slate-50 rounded-lg p-2 text-[11px] text-slate-600 space-y-0.5 font-mono">
                  {s.taxNumber && <div>VD: {s.taxOffice || '-'} / {s.taxNumber}</div>}
                  {s.iban && <div className="truncate text-slate-500 text-[10px]">IBAN: {s.iban}</div>}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                {showFinance && (
                  <button
                    onClick={() => {
                      setSelectedSupplier(s);
                      setPayAmount(Number(s.balance) || '');
                      setIsPaymentOpen(true);
                    }}
                    className="flex-1 py-1.5 px-2 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1"
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    <span>Ödeme</span>
                  </button>
                )}
                <button
                  onClick={() => openEditModal(s)}
                  className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 transition-colors"
                  title="Düzenle"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setDeletingSupplier(s);
                    setIsDeleteOpen(true);
                  }}
                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors"
                  title="Sil"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Suppliers Table (Desktop) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Tedarikçi Firma</th>
                <th className="py-3.5 px-4">İletişim & Yetkili</th>
                <th className="py-3.5 px-4">Vergi Dairesi / IBAN</th>
                <th className="py-3.5 px-4 text-center">Sağlanan Parça</th>
                {showFinance && (
                  <th className="py-3.5 px-4 text-right">Cari Bakiye (Borç)</th>
                )}
                <th className="py-3.5 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={showFinance ? 6 : 5} className="py-12 text-center text-slate-400">
                    Kayıtlı tedarikçi bulunamadı.
                  </td>
                </tr>
              ) : (
                initialSuppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block text-sm">{s.companyName}</span>
                      {s.address && <span className="text-[11px] text-slate-400 line-clamp-1">{s.address}</span>}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 space-y-0.5">
                      <div className="font-semibold text-slate-800">{s.contactName || '-'}</div>
                      <a href={`tel:${s.phone}`} className="flex items-center gap-1.5 font-mono text-blue-600 hover:underline">
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span>{s.phone}</span>
                      </a>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px]">
                      {s.taxNumber && <div>{s.taxOffice} - {s.taxNumber}</div>}
                      {s.iban && <div className="text-slate-400 truncate max-w-xs">{s.iban}</div>}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-700">
                      {s.products?.length || 0}
                    </td>
                    {showFinance && (
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-sm">
                        <span className={Number(s.balance) > 0 ? 'text-rose-600' : 'text-slate-700'}>
                          {formatCurrency(s.balance)}
                        </span>
                      </td>
                    )}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {showFinance && (
                          <button
                            onClick={() => {
                              setSelectedSupplier(s);
                              setPayAmount(Number(s.balance) || '');
                              setIsPaymentOpen(true);
                            }}
                            className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-bold rounded-lg transition-colors inline-flex items-center gap-1"
                            title="Ödeme Yap"
                          >
                            <Wallet className="h-3.5 w-3.5" />
                            <span>Ödeme</span>
                          </button>
                        )}
                        <button
                          onClick={() => openEditModal(s)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 transition-colors"
                          title="Düzenle"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setDeletingSupplier(s);
                            setIsDeleteOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors"
                          title="Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Supplier Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Yeni Tedarikçi Firma Ekle"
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
              <label className="block font-bold text-slate-700 mb-1">Firma Adı *</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Örn: Özler Otomotiv A.Ş."
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Yetkili Kişi</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Örn: Selim Özler"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Telefon *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0212 555 0000"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">E-Posta</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="siparis@firma.com"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Vergi Dairesi</label>
              <input
                type="text"
                value={taxOffice}
                onChange={(e) => setTaxOffice(e.target.value)}
                placeholder="İkitelli V.D."
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Vergi Numarası</label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="10 Haneli Vergi No"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">IBAN Numarası</label>
            <input
              type="text"
              value={iban}
              onChange={(e) => setIban(e.target.value.toUpperCase())}
              placeholder="TR00 0000 0000 0000 0000 0000 00"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono uppercase"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Firma Adresi</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Sanayi sitesi ve açık adres..."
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
              <span>Tedarikçiyi Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Supplier Payment Modal */}
      <Modal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        title="Tedarikçiye Cari Ödeme Yap"
        description={selectedSupplier ? `${selectedSupplier.companyName}` : ''}
        maxWidth="md"
      >
        <form onSubmit={handlePayment} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ödeme Tutarı (₺) *</label>
            <input
              type="number"
              step="0.01"
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value ? Number(e.target.value) : '')}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono text-sm font-bold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ödeme Yöntemi</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white font-semibold"
            >
              <option value={PaymentMethod.BANK_TRANSFER}>Banka Havalesi / EFT</option>
              <option value={PaymentMethod.CASH}>Nakit (Kasa Çıkışı)</option>
              <option value={PaymentMethod.CREDIT_CARD}>Kredi Kartı</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama / Dekont Notu</label>
            <input
              type="text"
              value={payDescription}
              onChange={(e) => setPayDescription(e.target.value)}
              placeholder="Örn: Parça faturası ödemesi"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsPaymentOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Ödemeyi Gerçekleştir</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Supplier Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setEditingSupplier(null);
        }}
        title="Tedarikçi Bilgilerini Düzenle"
        description={editingSupplier?.companyName}
        maxWidth="lg"
      >
        <form onSubmit={handleUpdate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Firma Adı *</label>
              <input
                type="text"
                required
                value={editCompanyName}
                onChange={(e) => setEditCompanyName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Yetkili Kişi</label>
              <input
                type="text"
                value={editContactName}
                onChange={(e) => setEditContactName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Telefon *</label>
              <input
                type="text"
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">E-Posta</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Vergi Dairesi</label>
              <input
                type="text"
                value={editTaxOffice}
                onChange={(e) => setEditTaxOffice(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Vergi Numarası</label>
              <input
                type="text"
                value={editTaxNumber}
                onChange={(e) => setEditTaxNumber(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">IBAN Numarası</label>
            <input
              type="text"
              value={editIban}
              onChange={(e) => setEditIban(e.target.value.toUpperCase())}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono uppercase"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Firma Adresi</label>
            <input
              type="text"
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsEditOpen(false);
                setEditingSupplier(null);
              }}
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
              <span>Güncelle</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeletingSupplier(null);
        }}
        title="Tedarikçiyi Sil"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-slate-600">
            <strong className="text-slate-900">{deletingSupplier?.companyName}</strong> isimli tedarikçiyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsDeleteOpen(false);
                setDeletingSupplier(null);
              }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Evet, Sil</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

