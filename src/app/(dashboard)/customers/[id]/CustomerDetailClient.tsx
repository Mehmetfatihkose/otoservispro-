'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  Car,
  ClipboardList,
  Wallet,
  Phone,
  Mail,
  MapPin,
  FileText,
  PlusCircle,
  Edit,
  ArrowLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Clock,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { updateCustomer, deleteCustomer } from '@/actions/customer';
import { createVehicle } from '@/actions/vehicle';
import { StatusBadge, PriorityBadge, PaymentMethodBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { BackButton } from '@/components/ui/BackButton';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';
import { FuelType, TransmissionType } from '@/types';
import {
  TOP_FREQUENT_BRANDS,
  POPULAR_CAR_BRANDS,
  getModelsForBrand,
  getEnginesForModelAndYear,
  EngineOption,
} from '@/data/vehicleCatalog';

export default function CustomerDetailClient({
  customer,
  userRole,
}: {
  customer: any;
  userRole?: string;
}) {
  const router = useRouter();
  const showFinance = canViewFinance(userRole);
  const [activeTab, setActiveTab] = useState<'vehicles' | 'workOrders' | 'payments'>('vehicles');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDeleteCustomer = async () => {
    setLoading(true);
    setError(null);
    const res = await deleteCustomer(customer.id);
    if (res.success) {
      router.push('/customers');
    } else {
      setError(res.error || 'Müşteri silinemedi.');
      setIsDeleteOpen(false);
    }
    setLoading(false);
  };

  // Edit Customer Form state
  const [firstName, setFirstName] = useState(customer.firstName);
  const [lastName, setLastName] = useState(customer.lastName);
  const [phone, setPhone] = useState(customer.phone);
  const [email, setEmail] = useState(customer.email || '');
  const [address, setAddress] = useState(customer.address || '');
  const [taxNumber, setTaxNumber] = useState(customer.taxNumber || '');
  const [notes, setNotes] = useState(customer.notes || '');

  // Add Vehicle Form state
  const [plate, setPlate] = useState('');
  const [vin, setVin] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [modelYear, setModelYear] = useState<number | ''>('');
  const [engine, setEngine] = useState('');
  const [fuelType, setFuelType] = useState<FuelType>(FuelType.DIESEL);
  const [transmission, setTransmission] = useState<TransmissionType>(TransmissionType.MANUAL);
  const [color, setColor] = useState('');
  const [mileage, setMileage] = useState<number | ''>('');
  const [isCustomBrand, setIsCustomBrand] = useState(false);
  const [isCustomModel, setIsCustomModel] = useState(false);

  const availableModels = useMemo(() => getModelsForBrand(brand), [brand]);
  const availableEngines = useMemo(
    () => getEnginesForModelAndYear(brand, model, modelYear),
    [brand, model, modelYear]
  );

  const handleBrandChange = (newBrand: string) => {
    if (newBrand === '__OTHER__') {
      setIsCustomBrand(true);
      setBrand('');
      setModel('');
      setEngine('');
      return;
    }
    setIsCustomBrand(false);
    setBrand(newBrand);
    setModel('');
    setEngine('');
  };

  const handleModelChange = (newModel: string) => {
    if (newModel === '__OTHER__') {
      setIsCustomModel(true);
      setModel('');
      setEngine('');
      return;
    }
    setIsCustomModel(false);
    setModel(newModel);
    const engines = getEnginesForModelAndYear(brand, newModel, modelYear);
    if (engines && engines.length > 0) {
      const defaultEngine = engines[0];
      setEngine(defaultEngine.name);
      setFuelType(defaultEngine.fuelType);
      setTransmission(defaultEngine.transmission);
    } else {
      setEngine('');
    }
  };

  const handleYearChange = (newYear: number | '') => {
    setModelYear(newYear);
    if (newYear && brand && model) {
      const engines = getEnginesForModelAndYear(brand, model, newYear);
      if (engines && engines.length > 0) {
        const defaultEngine = engines[0];
        setEngine(defaultEngine.name);
        setFuelType(defaultEngine.fuelType);
        setTransmission(defaultEngine.transmission);
      }
    }
  };

  const handleEngineSelect = (selectedEngine: EngineOption) => {
    setEngine(selectedEngine.name);
    setFuelType(selectedEngine.fuelType);
    setTransmission(selectedEngine.transmission);
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await updateCustomer(customer.id, {
      firstName,
      lastName,
      phone,
      email,
      address,
      taxNumber,
      notes,
    });

    if (res.success) {
      setIsEditOpen(false);
      router.refresh();
    } else {
      setError(res.error || 'Güncelleme sırasında hata oluştu.');
    }
    setLoading(false);
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createVehicle({
      customerId: customer.id,
      plate,
      vin,
      brand,
      model,
      modelYear: modelYear ? Number(modelYear) : undefined,
      engine,
      fuelType,
      transmission,
      color,
      mileage: mileage ? Number(mileage) : 0,
    });

    if (res.success) {
      setIsAddVehicleOpen(false);
      setPlate('');
      setVin('');
      setBrand('');
      setModel('');
      setModelYear('');
      setEngine('');
      setColor('');
      setMileage('');
      router.refresh();
    } else {
      setError(res.error || 'Araç eklenirken bir hata oluştu.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Back button and title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/customers" />
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              {customer.firstName} {customer.lastName}
            </h2>
            <p className="text-xs text-slate-500">Müşteri Detay Kartı & Cari Hesap Ekstresi</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditOpen(true)}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <Edit className="h-4 w-4 text-slate-500" />
            <span>Düzenle</span>
          </button>
          <button
            onClick={() => setIsDeleteOpen(true)}
            className="p-2 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
            title="Müşteriyi Sil"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIsAddVehicleOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Araç Ekle</span>
          </button>
        </div>
      </div>

      {/* Customer Info Card & Summary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="font-bold text-slate-900 text-sm">İletişim Bilgileri</span>
            <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Kayıtlı Müşteri
            </span>
          </div>

          <div className="space-y-2 text-slate-600">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-900 font-mono">{customer.phone}</span>
            </div>
            {customer.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{customer.email}</span>
              </div>
            )}
            {customer.address && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{customer.address}</span>
              </div>
            )}
            {customer.taxNumber && (
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                <span className="font-mono">TC/Vergi No: {customer.taxNumber}</span>
              </div>
            )}
          </div>

          {customer.notes && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-[11px] text-slate-400 font-bold uppercase">Not:</p>
              <p className="text-slate-600 mt-0.5 italic">{customer.notes}</p>
            </div>
          )}
        </div>

        {/* Financial KPIs (Admin Only) or Operational Summary for Staff */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {showFinance ? (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Toplam Harcama</span>
                <span className="text-2xl font-black text-slate-900 font-mono mt-2">
                  {formatCurrency(customer.totalSpent)}
                </span>
                <span className="text-[11px] text-slate-400 mt-1">İş emirleri toplam bedeli</span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Toplam Ödenen</span>
                <span className="text-2xl font-black text-emerald-600 font-mono mt-2">
                  {formatCurrency(customer.totalPaid)}
                </span>
                <span className="text-[11px] text-slate-400 mt-1">Gerçekleşen tahsilatlar</span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Cari Bakiye</span>
                <span
                  className={`text-2xl font-black font-mono mt-2 ${
                    customer.currentBalance > 0 ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {formatCurrency(customer.currentBalance)}
                </span>
                <span className="text-[11px] text-slate-400 mt-1">
                  {customer.currentBalance > 0 ? 'Ödenmesi gereken borç' : 'Borcu bulunmuyor'}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Kayıtlı Araçlar</span>
                <span className="text-2xl font-black text-blue-600 font-mono mt-2">
                  {customer.vehicles.length} Araç
                </span>
                <span className="text-[11px] text-slate-400 mt-1">Müşteriye ait sistemdeki araçlar</span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Servis Geçmişi</span>
                <span className="text-2xl font-black text-emerald-600 font-mono mt-2">
                  {customer.workOrders.length} İş Emri
                </span>
                <span className="text-[11px] text-slate-400 mt-1">Atölyemizde yapılan işlemler</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-slate-200 gap-6 text-xs font-bold">
        <button
          onClick={() => setActiveTab('vehicles')}
          className={`pb-3 flex items-center gap-2 transition-colors relative ${
            activeTab === 'vehicles' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Car className="h-4 w-4" />
          <span>Kayıtlı Araçlar ({customer.vehicles.length})</span>
          {activeTab === 'vehicles' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('workOrders')}
          className={`pb-3 flex items-center gap-2 transition-colors relative ${
            activeTab === 'workOrders' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>İş Emri Geçmişi ({customer.workOrders.length})</span>
          {activeTab === 'workOrders' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t" />
          )}
        </button>

        {showFinance && (
          <button
            onClick={() => setActiveTab('payments')}
            className={`pb-3 flex items-center gap-2 transition-colors relative ${
              activeTab === 'payments' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Wallet className="h-4 w-4" />
            <span>Ödemeler & Tahsilatlar ({customer.payments.length})</span>
            {activeTab === 'payments' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t" />
            )}
          </button>
        )}
      </div>

      {/* Tab 1: Vehicles */}
      {activeTab === 'vehicles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customer.vehicles.length === 0 ? (
            <div className="col-span-full py-12 bg-white rounded-xl border border-slate-200 text-center text-xs text-slate-400">
              Bu müşteriye ait kayıtlı araç bulunamadı.
            </div>
          ) : (
            customer.vehicles.map((v: any) => (
              <div
                key={v.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="bg-slate-900 text-white font-mono font-bold px-2.5 py-1 rounded text-xs tracking-wider">
                      {v.plate}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {v.modelYear || '-'}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">
                    {v.brand} {v.model}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {v.engine || ''} • {v.fuelType} • {v.transmission}
                  </p>
                  <p className="text-xs font-mono font-semibold text-slate-700 mt-2">
                    KM: {v.mileage?.toLocaleString('tr-TR')}
                  </p>
                  {v.vin && <p className="text-[11px] font-mono text-slate-400 mt-0.5">VIN: {v.vin}</p>}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href={`/vehicles/${v.id}`}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <span>Servis Geçmişi</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>

                  <Link
                    href={`/work-orders/new?customerId=${customer.id}&vehicleId=${v.id}`}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-blue-600 hover:text-white rounded text-[11px] font-bold text-slate-700 transition-colors"
                  >
                    + İş Emri Aç
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Work Orders */}
      {activeTab === 'workOrders' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase">
                <th className="py-3 px-4">İş Emri No</th>
                <th className="py-3 px-4">Araç</th>
                <th className="py-3 px-4">Şikayet / İşlem</th>
                <th className="py-3 px-4 text-center">Durum</th>
                {showFinance && <th className="py-3 px-4 text-right">Toplam</th>}
                {showFinance && <th className="py-3 px-4 text-right">Kalan</th>}
                <th className="py-3 px-4 text-center">Tarih</th>
                <th className="py-3 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customer.workOrders.length === 0 ? (
                <tr>
                  <td colSpan={showFinance ? 8 : 6} className="py-8 text-center text-slate-400">
                    Kayıtlı iş emri bulunmuyor.
                  </td>
                </tr>
              ) : (
                customer.workOrders.map((wo: any) => (
                  <tr key={wo.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {wo.orderNumber}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                        {wo.vehicle?.plate}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {wo.customerComplaint}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={wo.status} />
                    </td>
                    {showFinance && (
                      <>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {formatCurrency(wo.total)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold">
                          <span className={wo.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                            {formatCurrency(wo.balance)}
                          </span>
                        </td>
                      </>
                    )}
                    <td className="py-3 px-4 text-center text-slate-400">
                      {formatDate(wo.entryDate)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-blue-600 hover:text-white rounded text-[11px] font-bold text-slate-700 transition-colors"
                      >
                        Görüntüle
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Payments */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase">
                <th className="py-3 px-4">Tarih</th>
                <th className="py-3 px-4">Ödeme Yöntemi</th>
                <th className="py-3 px-4">Açıklama / Not</th>
                <th className="py-3 px-4 text-right">Tahsil Edilen Tutar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customer.payments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Tahsilat kaydı bulunmuyor.
                  </td>
                </tr>
              ) : (
                customer.payments.map((p: any) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {formatDate(p.createdAt, 'dd.MM.yyyy HH:mm')}
                    </td>
                    <td className="py-3 px-4">
                      <PaymentMethodBadge method={p.paymentMethod} />
                    </td>
                    <td className="py-3 px-4 text-slate-600">{p.note || '-'}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                      {formatCurrency(p.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Customer Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Müşteri Bilgilerini Düzenle"
        maxWidth="lg"
      >
        <form onSubmit={handleUpdateCustomer} className="space-y-4 text-xs">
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
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">E-Posta</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">TC / Vergi No</label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Adres</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Not</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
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

      {/* Add Vehicle Modal */}
      <Modal
        isOpen={isAddVehicleOpen}
        onClose={() => setIsAddVehicleOpen(false)}
        title="Müşteriye Yeni Araç Ekle"
        description={`${customer.firstName} ${customer.lastName} için araç tanımlayın.`}
        maxWidth="lg"
      >
        <form onSubmit={handleAddVehicle} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Plaka *</label>
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                placeholder="Örn: 34 ABC 123"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold uppercase"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">VIN / Şase Numarası</label>
              <input
                type="text"
                value={vin}
                onChange={(e) => setVin(e.target.value.toUpperCase())}
                placeholder="17 haneli şase numarası"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-slate-700">Marka *</label>
                {isCustomBrand && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomBrand(false);
                      setBrand('');
                    }}
                    className="text-[10px] text-blue-600 hover:underline"
                  >
                    Listeden Seç
                  </button>
                )}
              </div>
              {isCustomBrand ? (
                <input
                  type="text"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Örn: Ford, Tofaş..."
                  className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold"
                />
              ) : (
                <select
                  required
                  value={brand}
                  onChange={(e) => handleBrandChange(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold text-slate-800"
                >
                  <option value="">-- Marka Seçiniz --</option>
                  <optgroup label="⭐ Sık Tercih Edilen Markalar">
                    {TOP_FREQUENT_BRANDS.map((b) => (
                      <option key={`top-${b}`} value={b}>
                        {b}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="📋 Tüm Markalar (A-Z)">
                    {POPULAR_CAR_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </optgroup>
                  <option value="__OTHER__">➕ Diğer (Kendim Yazacağım)</option>
                </select>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-bold text-slate-700">Model *</label>
                {isCustomModel && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomModel(false);
                      setModel('');
                    }}
                    className="text-[10px] text-blue-600 hover:underline"
                  >
                    Listeden Seç
                  </button>
                )}
              </div>
              {isCustomModel ? (
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Örn: Passat, Megane..."
                  className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold"
                />
              ) : (
                <select
                  required
                  value={model}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold text-slate-800"
                >
                  {!availableModels.includes(model) && model && (
                    <option value={model}>{model}</option>
                  )}
                  {availableModels.length === 0 && (
                    <option value="">Önce marka seçiniz</option>
                  )}
                  {availableModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value="__OTHER__">➕ Diğer Model (Kendim Yazacağım)</option>
                </select>
              )}
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Model Yılı</label>
              <select
                value={modelYear}
                onChange={(e) => handleYearChange(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold"
              >
                <option value="">-- Yıl Seçiniz --</option>
                {Array.from({ length: 35 }, (_, i) => 2026 - i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Otomatik Motor & Güç Seçimi */}
          {availableEngines.length > 0 && (
            <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1.5 animate-in fade-in">
              <span className="text-[11px] font-black uppercase text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {brand} {model} Motor Seçenekleri (Otomatik Dolar):
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {availableEngines.map((eng) => (
                  <button
                    key={eng.name}
                    type="button"
                    onClick={() => handleEngineSelect(eng)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] border transition-all ${
                      engine === eng.name
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                        : 'bg-white hover:bg-emerald-100 text-emerald-950 border-emerald-300'
                    }`}
                  >
                    ⚡ {eng.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Motor Tanımı / Hacmi</label>
              <input
                type="text"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                placeholder="Örn: 1.6 TDI (120 HP) veya 1.5 TSI"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-semibold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Renk</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="Örn: Beyaz, Füme, Siyah..."
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Yakıt Tipi</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as FuelType)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value={FuelType.DIESEL}>Dizel</option>
                <option value={FuelType.GASOLINE}>Benzin</option>
                <option value={FuelType.LPG}>LPG</option>
                <option value={FuelType.HYBRID}>Hibrit</option>
                <option value={FuelType.ELECTRIC}>Elektrik</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Vites Tipi</label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as TransmissionType)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value={TransmissionType.MANUAL}>Manuel</option>
                <option value={TransmissionType.AUTOMATIC}>Otomatik</option>
                <option value={TransmissionType.SEMI_AUTOMATIC}>Yarı Otomatik</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mevcut KM</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(e.target.value ? Number(e.target.value) : '')}
                placeholder="120000"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddVehicleOpen(false)}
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
              <span>Aracı Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Customer Confirm Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Müşteri Kartını Silmek İstiyor Musunuz?"
        description={`${customer.firstName} ${customer.lastName} isimli müşteriyi sistemden silmek üzeresiniz.`}
      >
        <div className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-slate-600">
            Müşterinin atölyede devam eden aktif bir iş emri varsa sistem silmeye izin vermeyecektir.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleDeleteCustomer}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold rounded-lg flex items-center gap-2 shadow-sm"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              <span>Evet, Müşteriyi Sil</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
