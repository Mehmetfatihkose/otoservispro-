'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Car,
  Search,
  PlusCircle,
  Users,
  ChevronRight,
  Loader2,
  AlertCircle,
  Gauge,
  Fuel,
  Sparkles,
  CheckCircle2,
  Wrench,
  Edit3,
} from 'lucide-react';
import { createVehicle } from '@/actions/vehicle';
import { Modal } from '@/components/ui/Modal';
import { formatDate, fuelTypeLabel, transmissionLabel } from '@/lib/formatters';
import { FuelType, TransmissionType } from '@/types';
import {
  TOP_FREQUENT_BRANDS,
  POPULAR_CAR_BRANDS,
  getModelsForBrand,
  getEnginesForModelAndYear,
  EngineOption,
} from '@/data/vehicleCatalog';

interface VehiclesClientProps {
  initialVehicles: any[];
  customers: any[];
  initialSearch?: string;
}

export default function VehiclesClient({
  initialVehicles,
  customers,
  initialSearch = '',
}: VehiclesClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [customerId, setCustomerId] = useState('');
  const [plate, setPlate] = useState('');
  const [vin, setVin] = useState('');
  const [brand, setBrand] = useState('Volkswagen');
  const [model, setModel] = useState('Passat');
  const [modelYear, setModelYear] = useState<number | ''>(2020);
  const [engine, setEngine] = useState('1.6 TDI (120 HP) DSG');
  const [fuelType, setFuelType] = useState<FuelType>(FuelType.DIESEL);
  const [transmission, setTransmission] = useState<TransmissionType>(TransmissionType.AUTOMATIC);
  const [color, setColor] = useState('');
  const [mileage, setMileage] = useState<number | ''>('');

  const [isCustomBrand, setIsCustomBrand] = useState(false);
  const [isCustomModel, setIsCustomModel] = useState(false);

  // Catalog helpers — memoized so expensive 31k-model sort only runs when brand/model/year changes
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
      const defaultEngine = engines[0];
      setEngine(defaultEngine.name);
      setFuelType(defaultEngine.fuelType);
      setTransmission(defaultEngine.transmission);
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
      const defaultEngine = engines[0];
      setEngine(defaultEngine.name);
      setFuelType(defaultEngine.fuelType);
      setTransmission(defaultEngine.transmission);
    } else {
      setEngine('');
    }
  };

  // When Model Year changes, re-filter engines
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

  // When user selects a specific engine option
  const handleEngineSelect = (selectedEngine: EngineOption) => {
    setEngine(selectedEngine.name);
    setFuelType(selectedEngine.fuelType);
    setTransmission(selectedEngine.transmission);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/vehicles?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createVehicle({
      customerId,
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
      setIsCreateOpen(false);
      setCustomerId('');
      setPlate('');
      setVin('');
      setBrand('Volkswagen');
      setModel('Passat');
      setModelYear(2020);
      setEngine('1.6 TDI (120 HP) DSG');
      setColor('');
      setMileage('');
      router.refresh();
    } else {
      setError(res.error || 'Araç kaydedilirken bir hata oluştu.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Car className="h-6 w-6 text-blue-600" />
            Araç Kataloğu & Servis Geçmişi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Sisteme kayıtlı araçlar, plaka/VIN araması ve geçmiş bakım kayıtları.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Yeni Araç Kaydet</span>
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
              placeholder="Plaka (örn: 34 SK 4120), VIN/Şase No, Marka, Model veya Müşteri Adı ile arayın..."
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
                router.push('/vehicles');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Temizle
            </button>
          )}
        </form>
      </div>

      {/* Vehicles Table & Mobile Cards */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Mobile Vehicle Cards (Screens < md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {initialVehicles.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Henüz kayıtlı bir araç bulunmuyor.
            </div>
          ) : (
            initialVehicles.map((v) => (
              <div key={v.id} className="p-4 space-y-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/vehicles/${v.id}`}
                    className="font-mono font-bold text-xs bg-slate-900 text-white px-2.5 py-1 rounded tracking-wider shadow-2xs"
                  >
                    {v.plate}
                  </Link>
                  <span className="font-mono font-semibold text-slate-600 text-[11px] bg-slate-100 px-2 py-0.5 rounded-full">
                    {v.workOrders?.length || 0} Servis
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-900">
                    {v.brand} {v.model}
                  </h4>
                  <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    {v.modelYear && <span>{v.modelYear} Model</span>}
                    {v.engine && <span>• {v.engine}</span>}
                    {v.color && <span>• {v.color}</span>}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 pt-1 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Sahibi</span>
                    <span className="font-semibold text-slate-800">
                      {v.customer.firstName} {v.customer.lastName}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Kilometre</span>
                    <span className="font-mono font-bold text-slate-800">
                      {Number(v.mileage || 0).toLocaleString('tr-TR')} KM
                    </span>
                  </div>
                </div>

                <Link
                  href={`/vehicles/${v.id}`}
                  className="w-full py-2 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg font-bold text-slate-700 text-xs flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Araç Detayını & Geçmişini İncele</span>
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
                <th className="py-3.5 px-4">Plaka</th>
                <th className="py-3.5 px-4">Araç / Model</th>
                <th className="py-3.5 px-4">Sahibi / Müşteri</th>
                <th className="py-3.5 px-4">Özellikler</th>
                <th className="py-3.5 px-4 text-right">Kilometre</th>
                <th className="py-3.5 px-4 text-center">Servis Sayısı</th>
                <th className="py-3.5 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialVehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Henüz kayıtlı bir araç bulunmuyor. Yukarıdaki &quot;Yeni Araç Kaydet&quot; butonuna basarak ekleyebilirsiniz.
                  </td>
                </tr>
              ) : (
                initialVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-blue-50/40 transition-colors group">
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/vehicles/${v.id}`}
                        className="inline-block font-mono font-bold text-xs bg-slate-900 text-white px-2.5 py-1 rounded tracking-wider shadow-2xs group-hover:bg-blue-600 transition-colors"
                      >
                        {v.plate}
                      </Link>
                      {v.vin && (
                        <div className="text-[10px] text-slate-400 font-mono mt-1">
                          VIN: {v.vin}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">
                        {v.brand} {v.model}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {v.modelYear ? `${v.modelYear} Model` : ''} {v.engine ? `• ${v.engine}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/customers/${v.customer.id}`}
                        className="font-semibold text-slate-900 hover:text-blue-600 flex items-center gap-1.5"
                      >
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {v.customer.firstName} {v.customer.lastName}
                        </span>
                      </Link>
                      <div className="text-[11px] text-slate-400 font-mono">{v.customer.phone}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-600">
                          {fuelTypeLabel(v.fuelType)}
                        </span>
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-600">
                          {transmissionLabel(v.transmission)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      {v.mileage?.toLocaleString('tr-TR')} KM
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-700">
                      {v.workOrders.length}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/vehicles/${v.id}`}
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

      {/* New Vehicle Modal with Automatic Spec Suggestions */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Yeni Araç Kaydı (Otomatik Motor & Özellik Tanımlama)"
        description="Marka ve model seçtiğinizde motor tipi, yakıt ve şanzıman özellikleri otomatik olarak tanımlanır."
        maxWidth="xl"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Araç Sahibi (Müşteri) *</label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white font-semibold"
            >
              <option value="">-- Müşteri Seçiniz --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Plaka *</label>
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                placeholder="Örn: 34 ABC 123"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-black uppercase text-sm"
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

          {/* STEP 1: Marka & Model & Yıl Dropdowns */}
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
              {/* Marka Dropdown */}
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

              {/* Model Dropdown */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Model *</label>
                {isCustomModel ? (
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Örn: Şahin, Passat, Megane..."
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
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                    <option value="__OTHER__">➕ Diğer Model (Kendim Yazacağım)</option>
                  </select>
                )}
              </div>

              {/* Model Yılı */}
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
          </div>

          {/* STEP 2: Otomatik Motor & Güç Seçimi */}
          {availableEngines.length > 0 && (
            <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2 animate-in fade-in">
              <span className="text-[11px] font-black uppercase text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                2. {brand} {model} İçin Tespit Edilen Motor Seçenekleri (Tıklayınca Otomatik Dolar):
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

          {/* STEP 3: Otomatik Dolan / Düzenlenebilir Araç Özellikleri */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Motor Hacmi & Tipi</label>
              <input
                type="text"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                placeholder="Örn: 1.6 TDI 120 HP veya 1.6 ie LPG"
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mevcut Kilometre (KM)</label>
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
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2 shadow-sm"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>Aracı ve Özelliklerini Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
