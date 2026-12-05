'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Car,
  Users,
  ClipboardList,
  Calendar,
  Wrench,
  Package,
  ArrowLeft,
  PlusCircle,
  Edit,
  Clock,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Edit3,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { updateVehicle, deleteVehicle, transferVehicle } from '@/actions/vehicle';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { BackButton } from '@/components/ui/BackButton';
import { formatCurrency, formatDate, fuelTypeLabel, transmissionLabel } from '@/lib/formatters';
import { FuelType, TransmissionType } from '@/types';
import { canViewFinance } from '@/lib/rbac';
import {
  TOP_FREQUENT_BRANDS,
  POPULAR_CAR_BRANDS,
  getModelsForBrand,
  getEnginesForModelAndYear,
  EngineOption,
} from '@/data/vehicleCatalog';

export default function VehicleDetailClient({
  vehicle,
  customers = [],
  userRole,
}: {
  vehicle: any;
  customers?: any[];
  userRole?: string;
}) {
  const showFinance = canViewFinance(userRole);
  const router = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transferCustomerId, setTransferCustomerId] = useState('');
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferCustomerId) return;
    setLoading(true);
    setError(null);
    const res = await transferVehicle(vehicle.id, transferCustomerId);
    if (res.success) {
      setIsTransferOpen(false);
      router.refresh();
    } else {
      setError(res.error || 'Araç devri yapılamadı.');
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    const res = await deleteVehicle(vehicle.id);
    if (res.success) {
      router.push('/vehicles');
    } else {
      setError(res.error || 'Araç silinemedi.');
      setIsDeleteOpen(false);
    }
    setLoading(false);
  };

  // Edit state
  const [plate, setPlate] = useState(vehicle.plate);
  const [vin, setVin] = useState(vehicle.vin || '');
  const [brand, setBrand] = useState(vehicle.brand);
  const [model, setModel] = useState(vehicle.model);
  const [modelYear, setModelYear] = useState<number | ''>(vehicle.modelYear || '');
  const [engine, setEngine] = useState(vehicle.engine || '');
  const [fuelType, setFuelType] = useState<FuelType>(vehicle.fuelType || FuelType.DIESEL);
  const [transmission, setTransmission] = useState<TransmissionType>(vehicle.transmission || TransmissionType.MANUAL);
  const [color, setColor] = useState(vehicle.color || '');
  const [mileage, setMileage] = useState<number | ''>(vehicle.mileage || '');
  const [notes, setNotes] = useState(vehicle.notes || '');

  // Catalog state
  const [isCustomBrand, setIsCustomBrand] = useState(!POPULAR_CAR_BRANDS.includes(vehicle.brand));
  const [isCustomModel, setIsCustomModel] = useState(false);

  // Memoized catalog helpers
  const availableModels = useMemo(() => getModelsForBrand(brand), [brand]);
  const availableEngines = useMemo(() => getEnginesForModelAndYear(brand, model, modelYear), [brand, model, modelYear]);

  // When Brand changes, reset model and engine
  const handleBrandChange = (newBrand: string) => {
    if (newBrand === '__OTHER__') {
      setIsCustomBrand(true);
      setIsCustomModel(true);
      setBrand('');
      setModel('');
      setEngine('');
      return;
    }
    setIsCustomBrand(false);
    setBrand(newBrand);
    const models = getModelsForBrand(newBrand);
    const firstModel = models[0] || '';
    setModel(firstModel);
    const engines = getEnginesForModelAndYear(newBrand, firstModel, modelYear);
    if (engines && engines.length > 0) {
      setEngine(engines[0].name);
      setFuelType(engines[0].fuelType);
      setTransmission(engines[0].transmission);
    } else {
      setEngine('');
    }
  };

  // When Model changes, reset engine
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
      setEngine(engines[0].name);
      setFuelType(engines[0].fuelType);
      setTransmission(engines[0].transmission);
    } else {
      setEngine('');
    }
  };

  // When Year changes, re-filter engines
  const handleYearChange = (newYear: number | '') => {
    setModelYear(newYear);
    if (newYear && brand && model) {
      const engines = getEnginesForModelAndYear(brand, model, newYear);
      if (engines && engines.length > 0) {
        setEngine(engines[0].name);
        setFuelType(engines[0].fuelType);
        setTransmission(engines[0].transmission);
      }
    }
  };

  // When user selects a specific engine option
  const handleEngineSelect = (selectedEngine: EngineOption) => {
    setEngine(selectedEngine.name);
    setFuelType(selectedEngine.fuelType);
    setTransmission(selectedEngine.transmission);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await updateVehicle(vehicle.id, {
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
      notes,
    });

    if (res.success) {
      setIsEditOpen(false);
      router.refresh();
    } else {
      setError(res.error || 'Araç bilgileri güncellenirken hata oluştu.');
    }
    setLoading(false);
  };


  const lastService = vehicle.workOrders[0];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/vehicles" />
          <div>
            <div className="flex items-center gap-2.5">
              <span className="bg-slate-900 text-white font-mono font-bold px-3 py-1 rounded text-base tracking-wider shadow-xs">
                {vehicle.plate}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {vehicle.brand} {vehicle.model}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Detaylı Araç Servis Geçmişi, Değişen Parçalar ve Zaman Çizelgesi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {customers && customers.length > 0 && (
            <button
              onClick={() => { setTransferCustomerId(''); setError(null); setIsTransferOpen(true); }}
              className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-xs font-bold text-indigo-700 flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <RefreshCw className="h-4 w-4 text-indigo-600" />
              <span>Sahibini Devret</span>
            </button>
          )}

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
            title="Aracı Sil"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <Link
            href={`/work-orders/new?customerId=${vehicle.customerId}&vehicleId=${vehicle.id}`}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Yeni İş Emri Başlat</span>
          </Link>
        </div>
      </div>

      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vehicle Specs Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="font-bold text-slate-900 text-sm">Teknik Özellikler</span>
            <span className="font-mono text-slate-400">{vehicle.modelYear || '-'} Model</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-slate-600">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Motor</span>
              <span className="font-semibold text-slate-900">{vehicle.engine || '-'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Yakıt & Vites</span>
              <span className="font-semibold text-slate-900">{fuelTypeLabel(vehicle.fuelType)} / {transmissionLabel(vehicle.transmission)}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Renk</span>
              <span className="font-semibold text-slate-900">{vehicle.color || '-'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Son Kilometre</span>
              <span className="font-mono font-bold text-slate-900">{vehicle.mileage?.toLocaleString('tr-TR')} KM</span>
            </div>
          </div>

          {vehicle.vin && (
            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">VIN / Şase Numarası</span>
              <span className="font-mono font-semibold text-slate-800 text-[11px]">{vehicle.vin}</span>
            </div>
          )}

          {vehicle.notes && (
            <div className="pt-2 border-t border-slate-100 text-slate-600 italic">
              &quot;{vehicle.notes}&quot;
            </div>
          )}
        </div>

        {/* Owner Customer Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
              <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Users className="h-4 w-4 text-blue-600" />
                Ruhsat Sahibi
              </span>
              <Link
                href={`/customers/${vehicle.customer.id}`}
                className="text-[11px] text-blue-600 font-semibold hover:underline"
              >
                Müşteri Kartı &rarr;
              </Link>
            </div>

            <div className="space-y-1.5">
              <p className="font-black text-sm text-slate-900">
                {vehicle.customer.firstName} {vehicle.customer.lastName}
              </p>
              <p className="font-mono text-slate-600 font-semibold">{vehicle.customer.phone}</p>
              {vehicle.customer.email && <p className="text-slate-500">{vehicle.customer.email}</p>}
              {vehicle.customer.address && <p className="text-slate-500 line-clamp-2">{vehicle.customer.address}</p>}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-slate-500 text-[11px]">
            <span>Kayıt Tarihi:</span>
            <span>{formatDate(vehicle.customer.createdAt)}</span>
          </div>
        </div>

        {/* Maintenance Summary KPIs */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between text-xs">
          <div>
            <div className="border-b border-slate-100 pb-2.5 mb-3">
              <span className="font-bold text-slate-900 text-sm">
                {showFinance ? 'Servis Harcama Özeti' : 'Servis & Bakım Özeti'}
              </span>
            </div>

            <div className="space-y-3">
              {showFinance ? (
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Toplam Servis Harcaması</span>
                  <span className="text-2xl font-black font-mono text-slate-900">
                    {formatCurrency(vehicle.totalSpent)}
                  </span>
                </div>
              ) : (
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Toplam Servis Kaydı</span>
                  <span className="text-2xl font-black font-mono text-blue-600">
                    {vehicle.workOrders.length} İşlem
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Tamamlanan Bakım</span>
                  <span className="font-mono font-bold text-emerald-600 text-base">
                    {vehicle.completedServicesCount} Adet
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Son Servis</span>
                  <span className="font-medium text-slate-700 text-[11px]">
                    {lastService ? formatDate(lastService.entryDate) : 'Yok'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Service History Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">
              Araç Servis & Bakım Geçmişi Zaman Çizelgesi
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Toplam {vehicle.workOrders.length} servis kaydı
          </span>
        </div>

        {vehicle.workOrders.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Bu araca ait kayıtlı servis işlemi bulunamadı.
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 pl-6">
            {vehicle.workOrders.map((wo: any) => (
              <div key={wo.id} className="relative group">
                {/* Timeline Bullet */}
                <div className="absolute -left-[31px] top-1.5 h-4 w-4 rounded-full bg-blue-600 ring-4 ring-white border-2 border-blue-600" />

                <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 hover:border-blue-300 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 pb-3 mb-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="font-mono font-black text-sm text-slate-900 hover:text-blue-600"
                      >
                        {wo.orderNumber}
                      </Link>
                      <StatusBadge status={wo.status} />
                      <PriorityBadge priority={wo.priority} />
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      {showFinance && (
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          {formatCurrency(wo.total)}
                        </span>
                      )}
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {formatDate(wo.entryDate, 'dd.MM.yyyy HH:mm')}
                      </span>
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="px-3 py-1 bg-white hover:bg-blue-600 hover:text-white border border-slate-200 rounded-md font-bold text-[11px] text-slate-700 transition-colors"
                      >
                        İncele &rarr;
                      </Link>
                    </div>
                  </div>

                  {/* Complaints & Diagnosis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mb-3">
                    <div>
                      <span className="font-bold text-slate-700 block mb-0.5">Müşteri Şikayeti:</span>
                      <p className="text-slate-600 bg-white p-2.5 rounded-lg border border-slate-100">
                        {wo.customerComplaint}
                      </p>
                    </div>
                    {wo.diagnosis && (
                      <div>
                        <span className="font-bold text-slate-700 block mb-0.5">Yapılan Teşhis / İşlem:</span>
                        <p className="text-slate-600 bg-white p-2.5 rounded-lg border border-slate-100">
                          {wo.diagnosis}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Items used in this service */}
                  {wo.items && wo.items.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200/80">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Takılan Parçalar ve Yapılan İşçilikler ({wo.items.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {wo.items.map((item: any) => (
                          <div
                            key={item.id}
                            className="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              {item.type === 'PRODUCT' ? (
                                <Package className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                              ) : (
                                <Wrench className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                              )}
                              <span className="text-slate-800 font-medium truncate">
                                {item.description}
                              </span>
                            </div>
                            {showFinance && (
                              <span className="font-mono font-bold text-slate-900 shrink-0 ml-2">
                                {formatCurrency(item.total)}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {wo.assignedEmployee && (
                    <div className="mt-3 pt-2 flex items-center justify-end text-[11px] text-slate-400 gap-1 font-medium">
                      <span>İşlemi Yapan Usta:</span>
                      <span className="text-slate-700 font-bold">
                        {wo.assignedEmployee.firstName} {wo.assignedEmployee.lastName}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Vehicle Modal — Full Catalog Version */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Araç Bilgilerini Düzenle"
        description="Marka ve model seçtiğinizde motor tipi, yakıt ve şanzıman özellikleri otomatik önerilir."
        maxWidth="xl"
      >
        <form onSubmit={handleUpdate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Plaka & VIN */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Plaka *</label>
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold uppercase text-sm"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">VIN / Şase Numarası</label>
              <input
                type="text"
                value={vin}
                onChange={(e) => setVin(e.target.value.toUpperCase())}
                placeholder="17 Haneli Şase No"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono uppercase"
              />
            </div>
          </div>

          {/* STEP 1: Marka, Model, Yıl */}
          <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase text-blue-900 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                1. Araç Marka, Model ve Yılını Seçin:
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsCustomBrand(!isCustomBrand);
                  setIsCustomModel(!isCustomBrand);
                }}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <Edit3 className="h-3 w-3" />
                <span>{isCustomBrand ? 'Listeden Seçime Dön' : 'Özel Marka/Model Yaz'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Marka */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Marka *</label>
                {isCustomBrand ? (
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Örn: Tofaş, Cupra, Chery..."
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold"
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

              {/* Model */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Model *</label>
                {isCustomModel ? (
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Örn: Passat, Megane, Clio..."
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold"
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
                      <option key={m} value={m}>{m}</option>
                    ))}
                    <option value="__OTHER__">➕ Diğer Model (Kendim Yazacağım)</option>
                  </select>
                )}
              </div>

              {/* Yıl */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Model Yılı</label>
                <select
                  value={modelYear}
                  onChange={(e) => handleYearChange(e.target.value ? Number(e.target.value) : '')}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold"
                >
                  <option value="">-- Yıl Seçiniz --</option>
                  {Array.from({ length: 35 }, (_, i) => 2026 - i).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* STEP 2: Motor Önerileri */}
          {availableEngines.length > 0 && (
            <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
              <span className="text-[11px] font-black uppercase text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                2. {brand} {model} İçin Motor Seçenekleri (Tıklayınca Otomatik Dolar):
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {availableEngines.map((eng) => (
                  <button
                    key={eng.name}
                    type="button"
                    onClick={() => handleEngineSelect(eng)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs border transition-all ${
                      engine === eng.name
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                        : 'bg-white hover:bg-emerald-100 text-emerald-950 border-emerald-300'
                    }`}
                  >
                    ⚡ {eng.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Motor, Yakıt, Vites */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Motor Hacmi & Tipi</label>
              <input
                type="text"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                placeholder="Örn: 1.6 TDI 120 HP"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-semibold bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Yakıt Tipi</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as FuelType)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white font-bold"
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
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white font-bold"
              >
                <option value={TransmissionType.AUTOMATIC}>Otomatik</option>
                <option value={TransmissionType.MANUAL}>Manuel</option>
                <option value={TransmissionType.SEMI_AUTOMATIC}>Yarı Otomatik</option>
              </select>
            </div>
          </div>

          {/* Kilometre & Renk */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Güncel Kilometre (KM)</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(e.target.value ? Number(e.target.value) : '')}
                placeholder="Örn: 125000"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Araç Rengi</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="Örn: Beyaz, Füme, Siyah"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Not */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Araç Notu</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Araçla ilgili özel notlar, dikkat edilmesi gerekenler..."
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
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2 shadow-sm"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>Araç Bilgilerini Güncelle</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Transfer Vehicle Modal */}
      <Modal
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        title="Araç Ruhsat Sahibini Devret"
        description={`${vehicle.plate} plakalı aracın servis geçmişini koruyarak yeni bir müşteriye devredin.`}
      >
        <form onSubmit={handleTransfer} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Mevcut Araç Sahibi:</span>
            <p className="font-bold text-slate-900 text-sm">
              {vehicle.customer ? `${vehicle.customer.firstName} ${vehicle.customer.lastName} (${vehicle.customer.phone})` : 'Bilinmiyor'}
            </p>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Yeni Araç Sahibi (Müşteri) Seçiniz *</label>
            <select
              required
              value={transferCustomerId}
              onChange={(e) => setTransferCustomerId(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-indigo-500 font-bold bg-white"
            >
              <option value="">-- Müşteri Seçin --</option>
              {customers
                .filter((c) => c.id !== vehicle.customerId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    👤 {c.firstName} {c.lastName} ({c.phone})
                  </option>
                ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsTransferOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading || !transferCustomerId}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-lg flex items-center gap-2 shadow-sm"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              <span>Aracı Yeni Sahibine Devret</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Vehicle Confirm Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Aracı Silmek İstiyor Musunuz?"
        description={`${vehicle.plate} plakalı aracı sistemden kaldırmak üzeresiniz.`}
      >
        <div className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-slate-600">
            Aracın devam eden aktif iş emri varsa sistem silmeye izin vermeyecektir.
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
              onClick={handleDelete}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold rounded-lg flex items-center gap-2 shadow-sm"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              <span>Evet, Aracı Sil</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
