'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ClipboardList,
  ArrowLeft,
  Car,
  Users,
  Wrench,
  AlertCircle,
  Loader2,
  PlusCircle,
  Trash2,
  Package,
  Wallet,
  Sparkles,
  CheckCircle2,
  Search,
  Phone,
  User,
  Zap,
  Gauge,
  Calendar,
  FileText,
  Edit3,
} from 'lucide-react';
import { createWorkOrder } from '@/actions/workOrder';
import { BackButton } from '@/components/ui/BackButton';
import { Priority, ItemType, PaymentMethod, FuelType, TransmissionType } from '@/types';
import { formatCurrency } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';
import {
  TOP_FREQUENT_BRANDS,
  POPULAR_CAR_BRANDS,
  getModelsForBrand,
  getEnginesForModelAndYear,
  EngineOption,
} from '@/data/vehicleCatalog';

interface NewWorkOrderClientProps {
  customers: any[];
  vehicles: any[];
  employees: any[];
  services: any[];
  products: any[];
  preselectedCustomerId?: string;
  preselectedVehicleId?: string;
  userRole?: string;
}

interface OrderItemDraft {
  id: string;
  type: ItemType;
  productId?: string;
  serviceId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
}

// Common Standard Workshop Operations for Easy Selection
const COMMON_WORKSHOP_OPERATIONS = [
  'Periyodik Yağ & Filtre Değişimi',
  'Ön Fren Balata Değişimi',
  'Arka Fren Balata / Kampana Değişimi',
  'Ön Fren Disk Değişimi & Taşlama',
  'Klima Gaz Dolumu, Kaçak Testi & Temizlik',
  'Ön Takım Kontrolü, Rot & Balans Ayarı',
  'Amortisör & Helezon Yay Değişimi',
  'Triger Seti & Devridaim Pompası Değişimi',
  'Debriyaj Baskı & Balata Seti Değişimi',
  'Akü Değişimi & Şarj Ölçümü',
  'Buji & Ateşleme Bobini Değişimi',
  'V Kayışı & Rulman Değişimi',
  'Motor Arıza Teşhisi & Bilgisayarlı Diyagnoz',
  'Ekspertiz & Genel Check-Up Kontrolü',
  'Genel Mekanik Tamir & İşçilik',
];

export default function NewWorkOrderClient({
  customers,
  vehicles,
  employees,
  services,
  products,
  preselectedCustomerId,
  preselectedVehicleId,
  userRole,
}: NewWorkOrderClientProps) {
  const showFinance = canViewFinance(userRole);
  const router = useRouter();

  // 1. Vehicle & Customer Fields (Always Visible & Editable)
  const [plate, setPlate] = useState('');
  const [matchedVehicle, setMatchedVehicle] = useState<any | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const [brand, setBrand] = useState('Volkswagen');
  const [model, setModel] = useState('Passat');
  const [modelYear, setModelYear] = useState<number | ''>(2020);
  const [engine, setEngine] = useState('1.6 TDI (120 HP) DSG Otomatik (B8)');
  const [fuelType, setFuelType] = useState<FuelType>(FuelType.DIESEL);
  const [transmission, setTransmission] = useState<TransmissionType>(TransmissionType.AUTOMATIC);
  const [mileage, setMileage] = useState<number | ''>('');
  const [vin, setVin] = useState('');

  // Custom text toggle for rare/special cars
  const [isCustomBrand, setIsCustomBrand] = useState(false);
  const [isCustomModel, setIsCustomModel] = useState(false);

  // 2. Selected Services & Parts
  const [items, setItems] = useState<OrderItemDraft[]>([]);
  const [customerComplaint, setCustomerComplaint] = useState('');
  const [assignedEmployeeId, setAssignedEmployeeId] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.NORMAL);
  const [depositAmount, setDepositAmount] = useState<number | ''>('');
  const [depositMethod, setDepositMethod] = useState<PaymentMethod>(PaymentMethod.CASH);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 3. Selection Dropdown States (Separated so service price does not bleed into product price)
  const [selectedServiceOption, setSelectedServiceOption] = useState('');
  const [selectedServicePrice, setSelectedServicePrice] = useState<number | ''>('');
  const [selectedServiceQty, setSelectedServiceQty] = useState<number>(1);

  const [selectedProductOption, setSelectedProductOption] = useState('');
  const [selectedProductPrice, setSelectedProductPrice] = useState<number | ''>('');
  const [selectedProductQty, setSelectedProductQty] = useState<number>(1);

  // Dynamic Catalog helpers — memoized so expensive 31k-model sort only runs when brand/model/year actually changes
  const availableModels = useMemo(() => getModelsForBrand(brand), [brand]);
  const availableEngines = useMemo(() => getEnginesForModelAndYear(brand, model, modelYear), [brand, model, modelYear]);

  const handleBrandSelect = (b: string) => {
    if (b === '__OTHER__') {
      setIsCustomBrand(true);
      setIsCustomModel(true);
      setBrand('');
      setModel('');
      setEngine('');
      return;
    }
    setIsCustomBrand(false);
    setBrand(b);
    const models = getModelsForBrand(b);
    const firstModel = models[0] || '';
    setModel(firstModel);
    const engines = getEnginesForModelAndYear(b, firstModel, modelYear);
    if (engines.length > 0) {
      setEngine(engines[0].name);
      setFuelType(engines[0].fuelType);
      setTransmission(engines[0].transmission);
    } else {
      setEngine('');
    }
  };

  const handleModelSelect = (m: string) => {
    if (m === '__OTHER__') {
      setIsCustomModel(true);
      setModel('');
      setEngine('');
      return;
    }
    setIsCustomModel(false);
    setModel(m);
    const engines = getEnginesForModelAndYear(brand, m, modelYear);
    if (engines.length > 0) {
      setEngine(engines[0].name);
      setFuelType(engines[0].fuelType);
      setTransmission(engines[0].transmission);
    } else {
      setEngine('');
    }
  };

  const handleYearChange = (newYear: number | '') => {
    setModelYear(newYear);
    if (newYear && brand && model) {
      const engines = getEnginesForModelAndYear(brand, model, newYear);
      if (engines.length > 0) {
        setEngine(engines[0].name);
        setFuelType(engines[0].fuelType);
        setTransmission(engines[0].transmission);
      }
    }
  };

  const handleEngineSelect = (eng: EngineOption) => {
    setEngine(eng.name);
    setFuelType(eng.fuelType);
    setTransmission(eng.transmission);
  };

  // Preselected setup
  useEffect(() => {
    if (preselectedVehicleId) {
      const v = vehicles.find((x) => x.id === preselectedVehicleId);
      if (v) {
        setPlate(v.plate);
        setMatchedVehicle(v);
        setBrand(v.brand);
        setModel(v.model);
        setModelYear(v.modelYear || '');
        setEngine(v.engine || '');
        setFuelType(v.fuelType || FuelType.DIESEL);
        setTransmission(v.transmission || TransmissionType.MANUAL);
        setMileage(v.mileage || '');
        setVin(v.vin || '');
        if (v.customer) {
          setCustomerName(`${v.customer.firstName} ${v.customer.lastName}`);
          setCustomerPhone(v.customer.phone || '');
        }
      }
    }
  }, [preselectedVehicleId, vehicles]);

  // Plate Lookup
  const handlePlateChange = (val: string) => {
    const clean = val.toUpperCase().replace(/[^A-Z0-9]/g, '');
    setPlate(clean);

    if (clean.length >= 5) {
      const found = vehicles.find((v) => v.plate.replace(/\s+/g, '') === clean);
      if (found) {
        setMatchedVehicle(found);
        setBrand(found.brand || 'Volkswagen');
        setModel(found.model || 'Passat');
        setModelYear(found.modelYear || 2020);
        setEngine(found.engine || '');
        setFuelType(found.fuelType || FuelType.DIESEL);
        setTransmission(found.transmission || TransmissionType.MANUAL);
        setMileage(found.mileage || '');
        setVin(found.vin || '');
        if (found.customer) {
          setCustomerName(`${found.customer.firstName} ${found.customer.lastName}`);
          setCustomerPhone(found.customer.phone || '');
        }
      } else {
        setMatchedVehicle(null);
      }
    } else {
      setMatchedVehicle(null);
    }
  };

  // Add Operation by direct click from list
  const handleAddDirect = (name: string) => {
    const newItem: OrderItemDraft = {
      id: Math.random().toString(),
      type: ItemType.SERVICE,
      description: name,
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      taxRate: 20,
    };
    setItems((prev) => [...prev, newItem]);
    if (!customerComplaint) {
      setCustomerComplaint(name);
    }
  };

  // Add from Service Dropdown
  const handleAddFromServiceDropdown = () => {
    if (!selectedServiceOption) return;

    const matchedService = services?.find((s) => s.name === selectedServiceOption);

    const newItem: OrderItemDraft = {
      id: Math.random().toString(),
      type: ItemType.SERVICE,
      serviceId: matchedService ? matchedService.id : undefined,
      description: selectedServiceOption,
      quantity: selectedServiceQty > 0 ? selectedServiceQty : 1,
      unitPrice: Number(selectedServicePrice) || 0,
      discount: 0,
      taxRate: 20,
    };

    setItems((prev) => [...prev, newItem]);
    if (!customerComplaint) setCustomerComplaint(selectedServiceOption);
    setSelectedServiceOption('');
    setSelectedServicePrice('');
    setSelectedServiceQty(1);
  };

  // Add from Product / Spare Part Dropdown
  const handleAddFromProductDropdown = () => {
    if (!selectedProductOption) return;

    const product = products.find((p) => p.id === selectedProductOption);
    if (!product) return;

    const newItem: OrderItemDraft = {
      id: Math.random().toString(),
      type: ItemType.PRODUCT,
      productId: product.id,
      description: `${product.name} (${product.brand || ''})`,
      quantity: selectedProductQty > 0 ? selectedProductQty : 1,
      unitPrice: Number(selectedProductPrice) || 0,
      discount: 0,
      taxRate: 20,
    };

    setItems((prev) => [...prev, newItem]);
    setSelectedProductOption('');
    setSelectedProductPrice('');
    setSelectedProductQty(1);
  };

  // Update item price directly in table
  const handlePriceChange = (id: string, newPrice: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unitPrice: newPrice } : item))
    );
  };

  // Update item quantity directly in table
  const handleQtyChange = (id: string, newQty: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: newQty > 0 ? newQty : 1 } : item))
    );
  };

  // Live Totals
  const calculatedSubtotal = items.reduce(
    (acc, i) => acc + (Number(i.quantity) || 1) * (Number(i.unitPrice) || 0),
    0
  );
  const calculatedTax = calculatedSubtotal * 0.2;
  const calculatedGrandTotal = calculatedSubtotal + calculatedTax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanPlate = plate.trim();
    if (!cleanPlate) {
      setError('Lütfen araç plakasını giriniz.');
      setLoading(false);
      return;
    }

    if (!customerPhone.trim()) {
      setError('Lütfen araç sahibinin telefon numarasını giriniz.');
      setLoading(false);
      return;
    }

    let payload: any = {
      customerComplaint: customerComplaint.trim() || 'Servis ve periyodik bakım talebi.',
      mileage: mileage ? Number(mileage) : undefined,
      assignedEmployeeId: assignedEmployeeId || undefined,
      priority: priority,
      items: items.map((i) => ({
        type: i.type,
        productId: i.productId,
        serviceId: i.serviceId,
        description: i.description,
        quantity: Number(i.quantity) || 1,
        unitPrice: Number(i.unitPrice) || 0,
        discount: i.discount || 0,
        taxRate: i.taxRate || 20,
      })),
      initialPayment:
        depositAmount && Number(depositAmount) > 0
          ? {
              amount: Number(depositAmount),
              paymentMethod: depositMethod,
              note: 'Servis açılış ön peşinatı',
            }
          : undefined,
    };

    if (matchedVehicle) {
      payload.vehicleId = matchedVehicle.id;
      payload.customerId = matchedVehicle.customerId;
    } else {
      payload.newCustomer = {
        firstName: customerName.trim() || 'Müşteri',
        lastName: '-',
        phone: customerPhone.trim(),
      };
      payload.newVehicle = {
        plate: cleanPlate,
        brand: brand.trim() || 'Genel',
        model: model.trim() || 'Araç',
        modelYear: modelYear ? Number(modelYear) : null,
        engine: engine.trim() || null,
        fuelType: fuelType,
        transmission: transmission,
        mileage: mileage ? Number(mileage) : 0,
        vin: vin.trim() || null,
      };
    }

    const res = await createWorkOrder(payload);

    if (res.success && res.data) {
      router.push(`/work-orders/${res.data.id}`);
    } else {
      setError(res.error || 'İş emri açılırken bir hata oluştu.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/work-orders" className="p-2.5 rounded-xl" iconClassName="h-5 w-5" />
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Zap className="h-6 w-6 text-amber-500 fill-amber-400" />
              Hızlı Araç Kabul & İş Emri Açılışı
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Araç sahibi iletişim bilgilerini, marka/model ve motor özelliklerini girerek servisi başlatın.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-bold text-xs flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* SECTION 1: ARAÇ SAHİBİ & ARAÇ BİLGİLERİ */}
        <div className="bg-white rounded-2xl border-2 border-blue-500/20 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-black uppercase tracking-wider text-blue-700 flex items-center gap-2">
              <Car className="h-4 w-4" />
              1. ADIM: Araç Sahibi ve Araç Bilgileri
            </span>
            {matchedVehicle && (
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Kayıtlı Araç ve Müşteri Eşleşti!
              </span>
            )}
          </div>

          {/* Plaka, Müşteri Adı ve Telefonu */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Plaka */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Araç Plakası *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  autoFocus
                  value={plate}
                  onChange={(e) => handlePlateChange(e.target.value)}
                  placeholder="34 ABC 123"
                  className="w-full text-xl sm:text-2xl font-mono font-black tracking-wider uppercase p-3 bg-slate-900 text-white rounded-xl border-2 border-slate-800 outline-none focus:border-blue-500 shadow-inner"
                />
              </div>
            </div>

            {/* Müşteri Adı Soyadı */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <User className="h-3.5 w-3.5 text-blue-600" />
                <span>Araç Sahibi Adı Soyadı *</span>
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Örn: Ahmet Yılmaz"
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 font-bold text-slate-900 text-sm"
              />
            </div>

            {/* Müşteri Telefonu */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                <span>Sahibinin Telefon No * (WhatsApp)</span>
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0532 111 22 33"
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 font-mono font-bold text-emerald-800 text-sm"
              />
            </div>
          </div>

          {/* Marka, Model, Yıl, Kilometre */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase text-slate-700 block">
                🏎️ Araç Modeli ve Teknik Özellikleri:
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

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              {/* Marka */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Marka</label>
                {isCustomBrand ? (
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Örn: Tofaş, Cupra, BYD..."
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold"
                  />
                ) : (
                  <select
                    value={brand}
                    onChange={(e) => handleBrandSelect(e.target.value)}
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
                <label className="block font-bold text-slate-700 mb-1">Model</label>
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
                    value={model}
                    onChange={(e) => handleModelSelect(e.target.value)}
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
                  {Array.from({ length: 35 }, (_, i) => 2026 - i).map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              {/* Giriş KM */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Giriş KM</label>
                <input
                  type="number"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value ? Number(e.target.value) : '')}
                  placeholder="125000"
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold"
                />
              </div>
            </div>

            {/* Motor & Donanım Girişi / Seçenekleri */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Motor Tanımı / Hacmi</label>
                  <input
                    type="text"
                    value={engine}
                    onChange={(e) => setEngine(e.target.value)}
                    placeholder="Örn: 1.6 TDI (120 HP) DSG veya 1.6 ie LPG"
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Yakıt & Vites</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={fuelType}
                      onChange={(e) => setFuelType(e.target.value as FuelType)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none font-bold text-xs"
                    >
                      <option value={FuelType.DIESEL}>Dizel</option>
                      <option value={FuelType.GASOLINE}>Benzin</option>
                      <option value={FuelType.LPG}>LPG</option>
                      <option value={FuelType.HYBRID}>Hibrit</option>
                      <option value={FuelType.ELECTRIC}>Elektrik</option>
                    </select>
                    <select
                      value={transmission}
                      onChange={(e) => setTransmission(e.target.value as TransmissionType)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none font-bold text-xs"
                    >
                      <option value={TransmissionType.AUTOMATIC}>Otomatik</option>
                      <option value={TransmissionType.MANUAL}>Manuel</option>
                      <option value={TransmissionType.SEMI_AUTOMATIC}>Yarı Oto</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Motor Seçenekleri Butonları */}
              {availableEngines.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-slate-600 block mb-1">
                    ⚡ {brand} {model} Motorunu Seçin (Tıklayınca otomatik tanımlanır):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {availableEngines.map((eng) => (
                      <button
                        key={eng.name}
                        type="button"
                        onClick={() => handleEngineSelect(eng)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                          engine === eng.name
                            ? 'bg-blue-600 text-white border-blue-700 shadow-2xs'
                            : 'bg-white hover:bg-blue-100 text-slate-800 border-slate-300'
                        }`}
                      >
                        ⚡ {eng.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Müşteri Şikayeti / Notu */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              <span>Müşteri Şikayeti / Yapılacak İş Açıklaması:</span>
            </label>
            <input
              type="text"
              value={customerComplaint}
              onChange={(e) => setCustomerComplaint(e.target.value)}
              placeholder="Örn: 10.000 bakımı yapılacak, ön frenden ses geliyor, klima kontrol edilecek."
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 font-medium text-xs text-slate-800"
            />
          </div>

          {/* Görevli Usta & Öncelik */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-blue-600" />
                <span>Görevli Usta / Teknisyen Ataması:</span>
              </label>
              <select
                value={assignedEmployeeId}
                onChange={(e) => setAssignedEmployeeId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 font-bold text-xs text-slate-800"
              >
                <option value="">-- Henüz Usta Atanmadı (Sonradan Atanabilir) --</option>
                {employees &&
                  employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      👨‍🔧 {emp.firstName} {emp.lastName} ({emp.position || 'Teknisyen'})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                <span>İş Emri Öncelik Durumu:</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-blue-500 font-bold text-xs text-slate-800"
              >
                <option value={Priority.LOW}>🟢 Düşük Öncelikli</option>
                <option value={Priority.NORMAL}>🔵 Normal Öncelikli</option>
                <option value={Priority.HIGH}>🟠 Yüksek Öncelikli</option>
                <option value={Priority.URGENT}>🔴 Acil / Bekletilmez</option>
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 2: YAPILACAK İŞLEMLER & PARÇALAR */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-blue-600" />
              2. ADIM: Yapılacak İşlemleri veya Parçaları Seçin
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Aşağıdaki açılır listelerden işlem veya yedek parça seçip fiyatını belirleyebilirsiniz.
            </p>
          </div>

          {/* TWO MAIN DROPDOWN SELECTION BARS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Hizmet / İşçilik Seçim Dropdown */}
            <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl space-y-2.5 text-xs">
              <div className="font-bold text-blue-950 flex items-center gap-1.5">
                <Wrench className="h-4 w-4 text-blue-600" />
                <span>🛠️ Hizmet / İşçilik Listesinden Seç:</span>
              </div>
              <div className="space-y-2">
                <select
                  value={selectedServiceOption}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedServiceOption(val);
                    const s = services?.find((x) => x.name === val);
                    if (s && s.defaultPrice) {
                      setSelectedServicePrice(Number(s.defaultPrice) || '');
                    }
                  }}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-bold text-slate-800"
                >
                  <option value="">-- Listeden İşlem Seçiniz --</option>
                  {COMMON_WORKSHOP_OPERATIONS.map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                  {services &&
                    services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} {s.defaultPrice ? `(${Number(s.defaultPrice).toLocaleString('tr-TR')} ₺)` : ''}
                      </option>
                    ))}
                </select>

                <div className="flex gap-2 items-center">
                  {showFinance && (
                    <input
                      type="number"
                      value={selectedServicePrice}
                      onChange={(e) =>
                        setSelectedServicePrice(e.target.value ? Number(e.target.value) : '')
                      }
                      placeholder="İşçilik Fiyatı (₺)"
                      className="flex-1 p-2 bg-white border border-slate-300 rounded-lg outline-none font-mono font-bold text-blue-700"
                    />
                  )}
                  <button
                    type="button"
                    disabled={!selectedServiceOption}
                    onClick={handleAddFromServiceDropdown}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-lg font-bold shadow-2xs transition-colors flex items-center gap-1 shrink-0"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Hizmeti Ekle</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Yedek Parça Seçim Dropdown */}
            <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-xl space-y-2.5 text-xs">
              <div className="font-bold text-amber-950 flex items-center gap-1.5">
                <Package className="h-4 w-4 text-amber-600" />
                <span>📦 Stoktaki Yedek Parçalardan Seç:</span>
              </div>
              <div className="space-y-2">
                <select
                  value={selectedProductOption}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedProductOption(val);
                    const p = products.find((x) => x.id === val);
                    if (p) {
                      setSelectedProductPrice(Number(p.salePrice) || '');
                    }
                  }}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-amber-500 font-bold text-slate-800"
                >
                  <option value="">-- Depodan Parça Seçiniz --</option>
                  {products &&
                    products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.brand || ''}) — Stok: {p.currentStock} {p.unit}
                      </option>
                    ))}
                </select>

                <div className="flex gap-2 items-center">
                  {showFinance && (
                    <input
                      type="number"
                      value={selectedProductPrice}
                      onChange={(e) =>
                        setSelectedProductPrice(e.target.value ? Number(e.target.value) : '')
                      }
                      placeholder="Parça Satış Fiyatı (₺)"
                      className="flex-1 p-2 bg-white border border-slate-300 rounded-lg outline-none font-mono font-bold text-amber-700"
                    />
                  )}
                  <button
                    type="button"
                    disabled={!selectedProductOption}
                    onClick={handleAddFromProductDropdown}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white rounded-lg font-bold shadow-2xs transition-colors flex items-center gap-1 shrink-0"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Parçayı Ekle</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick 1-Click Badges */}
          <div className="pt-2">
            <span className="text-[11px] font-bold text-slate-500 block mb-1.5">
              ⚡ Sık Yapılan Hızlı Seçimler (Tıklayınca doğrudan eklenir):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                '🛢️ 10.000 KM Yağ Bakımı',
                '🛑 Ön Balata Değişimi',
                '❄️ Klima Gaz Dolumu',
                '⚙️ Rot & Balans Ayarı',
                '🔋 Akü Değişimi',
                '🔍 Genel Kontrol / Ekspertiz',
              ].map((badge) => (
                <button
                  key={badge}
                  type="button"
                  onClick={() => handleAddDirect(badge)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold border border-slate-200 transition-colors"
                >
                  + {badge}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Items Editable List */}
          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs mt-4">
            <div className="bg-slate-100 px-4 py-2.5 font-bold text-slate-700 flex justify-between items-center text-[11px] uppercase">
              <span>Seçilen İşlem & Parçalar ({items.length})</span>
              {showFinance && <span>Fiyatını Girin (₺)</span>}
            </div>

            <div className="divide-y divide-slate-100 bg-white">
              {items.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  Henüz bir işlem veya parça seçilmedi. Yukarıdaki açılır listelerden seçip &quot;Ekle&quot;ye basın.
                </div>
              ) : (
                items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex-1 flex items-center gap-2">
                      <span className="text-slate-400 font-mono text-[11px] font-bold">
                        #{idx + 1}
                      </span>
                      {item.type === ItemType.PRODUCT ? (
                        <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded">
                          Parça
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
                          Hizmet
                        </span>
                      )}
                      <span className="font-bold text-slate-900 text-sm">{item.description}</span>
                    </div>

                    <div className="flex items-center gap-3 justify-end">
                      {/* Quantity Input */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-bold">Adet:</span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQtyChange(item.id, Number(e.target.value))}
                          className="w-14 p-1.5 border border-slate-300 rounded font-mono font-bold text-center outline-none focus:border-blue-500 bg-white"
                        />
                      </div>

                      {/* User-Defined Price Input */}
                      {showFinance && (
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-slate-400 font-bold">Fiyat (₺):</span>
                          <input
                            type="number"
                            step="1"
                            value={item.unitPrice === 0 ? '' : item.unitPrice}
                            onChange={(e) =>
                              handlePriceChange(item.id, e.target.value ? Number(e.target.value) : 0)
                            }
                            placeholder="0 ₺"
                            className="w-24 sm:w-28 p-1.5 border-2 border-emerald-500/40 rounded font-mono font-black text-right text-emerald-700 outline-none focus:border-emerald-600 bg-white text-sm"
                          />
                        </div>
                      )}

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* SECTION 2.5: ÖN PEŞİNAT / KAPORA GİRİŞİ (İsteğe Bağlı) */}
        {showFinance && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Wallet className="h-4 w-4 text-emerald-600" />
                Ön Peşinat / Kapora Girişi (İsteğe Bağlı)
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                Müşteriden araç kabulünde para alındıysa giriniz
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alınan Kapora Tutarı (₺):
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={depositAmount}
                  onChange={(e) =>
                    setDepositAmount(e.target.value ? Number(e.target.value) : '')
                  }
                  placeholder="0 ₺ (Boş bırakılabilir)"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-emerald-500 font-mono font-bold text-emerald-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ödeme Yöntemi:
                </label>
                <select
                  value={depositMethod}
                  onChange={(e) => setDepositMethod(e.target.value as PaymentMethod)}
                  disabled={!depositAmount || Number(depositAmount) <= 0}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:border-emerald-500 font-bold text-xs text-slate-800 disabled:opacity-50"
                >
                  <option value={PaymentMethod.CASH}>💵 Nakit</option>
                  <option value={PaymentMethod.CREDIT_CARD}>💳 Kredi Kartı / POS</option>
                  <option value={PaymentMethod.BANK_TRANSFER}>🏦 Banka Havalesi / EFT</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: CANLI TOPLAM & SERVİSİ BAŞLAT */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            {showFinance ? (
              <>
                <div className="flex items-center gap-4 text-xs text-slate-300">
                  <span>Ara Toplam: <b>{formatCurrency(calculatedSubtotal)}</b></span>
                  <span>KDV (%20): <b>{formatCurrency(calculatedTax)}</b></span>
                </div>
                <div className="text-3xl sm:text-4xl font-black font-mono text-emerald-400">
                  {formatCurrency(calculatedGrandTotal)}
                </div>
                <p className="text-[11px] text-slate-400">
                  Seçilen işlemlere göre hesaplanan genel toplam tutar.
                </p>
              </>
            ) : (
              <>
                <div className="text-sm font-bold text-slate-300">
                  İş Emri Özeti
                </div>
                <div className="text-3xl sm:text-4xl font-black font-mono text-blue-400">
                  {items.length} Kalem İşlem / Parça
                </div>
                <p className="text-[11px] text-slate-400">
                  Araç kabulü yapılıp atölye iş emri başlatılacak.
                </p>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2.5 transition-all hover:scale-105"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Servis Açılıyor...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5 text-slate-950" />
                  <span>Servisi Başlat & Fiş Yazdır ➔</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
