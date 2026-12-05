'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ClipboardList,
  Car,
  Users,
  PlusCircle,
  Trash2,
  Printer,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Wrench,
  Package,
  Wallet,
  FileText,
  AlertCircle,
  Loader2,
  ChevronRight,
  ShieldCheck,
  Send,
  Receipt,
  UserCheck,
  TrendingUp,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import {
  addWorkOrderItem,
  removeWorkOrderItem,
  updateWorkOrderStatus,
  addWorkOrderPayment,
  updateWorkOrderGeneral,
} from '@/actions/workOrder';
import { createInvoiceFromWorkOrder } from '@/actions/invoice';
import { StatusBadge, PriorityBadge, PaymentMethodBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { BackButton } from '@/components/ui/BackButton';
import { InvoicePrintView } from '@/components/print/InvoicePrintView';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';
import { WorkOrderStatus, Priority, ItemType, PaymentMethod } from '@/types';

interface WorkOrderDetailClientProps {
  workOrder: any;
  products: any[];
  services: any[];
  employees: any[];
  settings: Record<string, string>;
  userRole?: string;
}

export default function WorkOrderDetailClient({
  workOrder,
  products,
  services,
  employees,
  settings,
  userRole,
}: WorkOrderDetailClientProps) {
  const router = useRouter();
  const showFinance = canViewFinance(userRole);

  // Modals
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);
  const [isEditDiagOpen, setIsEditDiagOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [whatsappMessage, setWhatsappMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fast In-Page Line Item Adder
  const [inlineType, setInlineType] = useState<ItemType>(ItemType.SERVICE);
  const [inlineServiceId, setInlineServiceId] = useState('');
  const [inlineProductId, setInlineProductId] = useState('');
  const [inlineDescription, setInlineDescription] = useState('');
  const [inlineUnitPrice, setInlineUnitPrice] = useState<number | ''>('');
  const [inlineQty, setInlineQty] = useState(1);
  /** true = stoktan seç, false = dışarıdan (stok düşmez, sadece fiyat kaydedilir) */
  const [inlineFromStock, setInlineFromStock] = useState(true);


  // Add Item Modal State
  const [itemCategory, setItemCategory] = useState<'PRODUCT' | 'SERVICE' | 'LABOR'>('PRODUCT');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [itemUnitPrice, setItemUnitPrice] = useState<number | ''>('');
  const [itemDiscount, setItemDiscount] = useState<number | ''>(0);
  const [itemTaxRate, setItemTaxRate] = useState(20);

  // Payment State
  const [payAmount, setPayAmount] = useState<number | ''>(Number(workOrder.balance) || '');
  const [payMethod, setPayMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [payNote, setPayNote] = useState('');

  // Delivery State
  const [deliveredBy, setDeliveredBy] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('Araç test sürüşü yapıldı, sağlam teslim edildi.');

  // Diagnosis State
  const [diagnosisText, setDiagnosisText] = useState(workOrder.diagnosis || '');

  // Handle Mechanic / Employee Assignment
  const handleAssignEmployee = async (employeeId: string) => {
    setLoading(true);
    setError(null);
    const res = await updateWorkOrderGeneral(workOrder.id, {
      assignedEmployeeId: employeeId || undefined,
    });
    if (res.success) {
      router.refresh();
    } else {
      setError(res.error || 'Teknisyen ataması güncellenemedi.');
    }
    setLoading(false);
  };

  // Handle WhatsApp Notification
  const handleSendWhatsApp = () => {
    let cleanPhone = (workOrder.customer?.phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '9' + cleanPhone;
    } else if (!cleanPhone.startsWith('90') && cleanPhone.length === 10) {
      cleanPhone = '90' + cleanPhone;
    }
    const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(whatsappMessage)}`;
    window.open(url, '_blank');
    setIsWhatsAppOpen(false);
  };

  // Handle Inline Add Item
  const handleInlineAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    let desc = inlineDescription.trim();
    let price = Number(inlineUnitPrice) || 0;
    let prodId: string | undefined = undefined;
    let srvId: string | undefined = undefined;

    if (inlineType === ItemType.SERVICE && inlineServiceId) {
      const srv = services.find((s) => s.id === inlineServiceId);
      if (srv) {
        desc = desc || srv.name;
        price = price || Number(srv.defaultPrice);
        srvId = srv.id;
      }
    } else if (inlineType === ItemType.PRODUCT && inlineProductId && inlineFromStock) {
      // Stoktan seçildi → productId gönder, stok hareketi oluşacak
      const prod = products.find((p) => p.id === inlineProductId);
      if (prod) {
        desc = desc || `${prod.name}${prod.brand ? ` (${prod.brand})` : ''}`;
        price = price || Number(prod.salePrice);
        prodId = prod.id;
      }
    }
    // inlineFromStock=false ise: dışarıdan → productId yok, stok hareketi olmaz

    if (!desc) {
      alert('Lütfen bir hizmet/parça seçin veya işlem açıklaması girin.');
      return;
    }

    setLoading(true);
    setError(null);

    const res = await addWorkOrderItem({
      workOrderId: workOrder.id,
      type: inlineType,
      productId: prodId,
      serviceId: srvId,
      description: desc,
      quantity: inlineQty > 0 ? inlineQty : 1,
      unitPrice: price,
      discount: 0,
      taxRate: 20,
    });

    if (res.success) {
      setInlineServiceId('');
      setInlineProductId('');
      setInlineDescription('');
      setInlineUnitPrice('');
      setInlineQty(1);
      setInlineFromStock(true);
      router.refresh();
    } else {
      setError(res.error || 'Kalem eklenirken hata meydana geldi.');
    }
    setLoading(false);
  };


  // Quick Service Add Buttons
  const handleQuickAddService = async (title: string, price: number, type: ItemType = ItemType.SERVICE) => {
    setLoading(true);
    setError(null);

    const res = await addWorkOrderItem({
      workOrderId: workOrder.id,
      type,
      description: title,
      quantity: 1,
      unitPrice: price,
      discount: 0,
      taxRate: 20,
    });

    if (res.success) {
      router.refresh();
    } else {
      setError(res.error || 'İşlem eklenemedi.');
    }
    setLoading(false);
  };

  // Handle Product Selection change in Modal
  const handleProductSelect = (productId: string) => {
    setSelectedProductId(productId);
    const prod = products.find((p) => p.id === productId);
    if (prod) {
      setItemDescription(`${prod.name} (${prod.brand || ''})`);
      setItemUnitPrice(Number(prod.salePrice));
      setItemTaxRate(Number(prod.taxRate || 20));
    }
  };

  // Handle Service Selection change in Modal
  const handleServiceSelect = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const srv = services.find((s) => s.id === serviceId);
    if (srv) {
      setItemDescription(srv.name);
      setItemUnitPrice(Number(srv.defaultPrice));
      setItemTaxRate(Number(srv.taxRate || 20));
    }
  };

  // Add Item Handler from Modal
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await addWorkOrderItem({
      workOrderId: workOrder.id,
      type: itemCategory,
      productId: itemCategory === 'PRODUCT' ? selectedProductId : undefined,
      serviceId: itemCategory === 'SERVICE' ? selectedServiceId : undefined,
      description: itemDescription,
      quantity: Number(itemQty),
      unitPrice: Number(itemUnitPrice),
      discount: Number(itemDiscount || 0),
      taxRate: Number(itemTaxRate),
    });

    if (res.success) {
      setIsAddItemOpen(false);
      setSelectedProductId('');
      setSelectedServiceId('');
      setItemDescription('');
      setItemQty(1);
      setItemUnitPrice('');
      setItemDiscount(0);
      router.refresh();
    } else {
      setError(res.error || 'Kalem eklenirken hata meydana geldi.');
    }
    setLoading(false);
  };

  // Remove Item Handler
  const handleRemoveItem = async (itemId: string) => {
    if (!confirm('Bu kalemi iş emrinden silmek istediğinize emin misiniz? (Stok geri eklenecektir)')) {
      return;
    }
    setLoading(true);
    const res = await removeWorkOrderItem(itemId);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || 'Kalem silinemedi.');
    }
    setLoading(false);
  };

  // Status Change Handler
  const handleStatusChange = async (newStatus: WorkOrderStatus) => {
    setLoading(true);
    setError(null);
    const res = await updateWorkOrderStatus(workOrder.id, newStatus);
    if (res.success) {
      router.refresh();
    } else {
      setError(res.error || 'Durum güncellenemedi.');
    }
    setLoading(false);
  };

  // Payment Handler
  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await addWorkOrderPayment({
      workOrderId: workOrder.id,
      amount: Number(payAmount),
      paymentMethod: payMethod,
      note: payNote,
    });

    if (res.success) {
      setIsPaymentOpen(false);
      setPayAmount('');
      setPayNote('');
      router.refresh();
    } else {
      setError(res.error || 'Ödeme kaydedilemedi.');
    }
    setLoading(false);
  };

  // Delivery Handler
  const handleDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await updateWorkOrderStatus(workOrder.id, WorkOrderStatus.DELIVERED, {
      deliveredBy,
      deliveryNotes,
    });

    if (res.success) {
      setIsDeliveryOpen(false);
      router.refresh();
    } else {
      setError(res.error || 'Teslimat tamamlanamadı.');
    }
    setLoading(false);
  };

  // Save Diagnosis
  const handleSaveDiagnosis = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await updateWorkOrderGeneral(workOrder.id, {
      diagnosis: diagnosisText,
    });
    if (res.success) {
      setIsEditDiagOpen(false);
      router.refresh();
    } else {
      setError(res.error || 'Teşhis kaydedilemedi.');
    }
    setLoading(false);
  };

  // Create Official Invoice
  const handleCreateInvoice = async () => {
    setLoading(true);
    const res = await createInvoiceFromWorkOrder(workOrder.id);
    if (res.success && res.data) {
      router.push(`/invoices/${res.data.id}`);
    } else {
      alert(res.error || 'Fatura oluşturulamadı.');
    }
    setLoading(false);
  };

  const isDelivered = workOrder.status === 'DELIVERED';
  const isCancelled = workOrder.status === 'CANCELLED';

  return (
    <div className="space-y-6 pb-12">
      {/* Top Navigation & Status Workflow Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/work-orders" />
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono font-black text-lg text-slate-900">
                {workOrder.orderNumber}
              </span>
              <span className="bg-slate-900 text-white font-mono font-bold px-2.5 py-0.5 rounded text-xs">
                {workOrder.vehicle.plate}
              </span>
              <StatusBadge status={workOrder.status} />
              <PriorityBadge priority={workOrder.priority} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Giriş: {formatDate(workOrder.entryDate, 'dd.MM.yyyy HH:mm')} • KM: {workOrder.mileage?.toLocaleString('tr-TR')} • Yakıt: {workOrder.fuelLevel}
            </p>
          </div>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              const defaultMsg = workOrder.status === 'COMPLETED'
                ? `Sayın ${workOrder.customer?.firstName} ${workOrder.customer?.lastName}, ${workOrder.vehicle?.plate} plakalı aracınızın tüm bakım/onarım işlemleri tamamlanmış olup teslim almaya hazırdır. Bakiye: ${formatCurrency(workOrder.balance)}. Servisimizden teslim alabilirsiniz.`
                : `Sayın ${workOrder.customer?.firstName} ${workOrder.customer?.lastName}, ${workOrder.vehicle?.plate} plakalı aracınız servisimize kabul edilmiş olup atölyemizde işlemleri devam etmektedir.`;
              setWhatsappMessage(defaultMsg);
              setIsWhatsAppOpen(true);
            }}
            className="flex-1 sm:flex-initial justify-center px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-800 flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
            title="Müşteriye WhatsApp mesajı hazırla ve gönder"
          >
            <Send className="h-4 w-4 text-emerald-600" />
            <span>WhatsApp ile Bilgilendir</span>
          </button>

          <button
            onClick={() => setIsPrintOpen(true)}
            className="flex-1 sm:flex-initial justify-center px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
          >
            <Printer className="h-4 w-4 text-slate-500" />
            <span>Yazdır / Fiş</span>
          </button>

          <button
            onClick={handleCreateInvoice}
            disabled={loading}
            className="flex-1 sm:flex-initial justify-center px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
          >
            <Receipt className="h-4 w-4" />
            <span>Faturaya Aktar</span>
          </button>

          {!isDelivered && !isCancelled && (
            <button
              onClick={() => setIsDeliveryOpen(true)}
              className="w-full sm:w-auto justify-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Aracı Teslim Et</span>
            </button>
          )}
        </div>
      </div>

      {/* Workflow Stepper Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-xs">
        <div className="flex items-center overflow-x-auto gap-2 pb-1 text-xs font-bold whitespace-nowrap min-w-max">
          <button
            onClick={() => handleStatusChange(WorkOrderStatus.WAITING)}
            className={`px-3 py-1.5 rounded-lg border transition-all ${
              workOrder.status === 'WAITING'
                ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            1. Kabul / Bekliyor
          </button>

          <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />

          <button
            onClick={() => handleStatusChange(WorkOrderStatus.DIAGNOSING)}
            className={`px-3 py-1.5 rounded-lg border transition-all ${
              workOrder.status === 'DIAGNOSING'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            2. Diyagnoz & İnceleme
          </button>

          <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />

          <button
            onClick={() => handleStatusChange(WorkOrderStatus.IN_PROGRESS)}
            className={`px-3 py-1.5 rounded-lg border transition-all ${
              workOrder.status === 'IN_PROGRESS'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            3. Bakım / İşlemde
          </button>

          <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />

          <button
            onClick={() => handleStatusChange(WorkOrderStatus.WAITING_PART)}
            className={`px-3 py-1.5 rounded-lg border transition-all ${
              workOrder.status === 'WAITING_PART'
                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            4. Parça Bekliyor
          </button>

          <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />

          <button
            onClick={() => handleStatusChange(WorkOrderStatus.COMPLETED)}
            className={`px-3 py-1.5 rounded-lg border transition-all ${
              workOrder.status === 'COMPLETED'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            5. Tamamlandı (Hazır)
          </button>

          <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />

          <button
            onClick={() => setIsDeliveryOpen(true)}
            className={`px-3 py-1.5 rounded-lg border transition-all ${
              workOrder.status === 'DELIVERED'
                ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            6. Teslim Edildi
          </button>
        </div>
      </div>

      {/* Main Grid: Left 2 Cols (Items & Diagnostics), Right 1 Col (Finance & Summary) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Complaint & Diagnostic Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs text-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-bold text-slate-900 text-sm">Şikayet ve Atölye Teşhisi</span>
              <button
                onClick={() => setIsEditDiagOpen(true)}
                className="text-blue-600 font-bold hover:underline"
              >
                Teşhisi Düzenle
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block mb-0.5">
                  Müşteri Şikayeti:
                </span>
                <p className="text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100 font-medium">
                  {workOrder.customerComplaint}
                </p>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block mb-0.5">
                  Usta Teşhisi & İşlem Notu:
                </span>
                <p className="text-slate-800 bg-blue-50/50 p-3 rounded-lg border border-blue-100 font-medium">
                  {workOrder.diagnosis || 'Henüz usta teşhisi girilmedi.'}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-slate-500 text-[11px]">
              <span className="flex items-center gap-1 font-bold text-slate-700">
                <Users className="h-3.5 w-3.5 text-blue-600" />
                Görevli Usta / Teknisyen:
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={workOrder.assignedEmployeeId || ''}
                  onChange={(e) => handleAssignEmployee(e.target.value)}
                  disabled={isDelivered || isCancelled || loading}
                  className="p-1.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-xs text-slate-800 outline-none focus:border-blue-500 disabled:opacity-60"
                >
                  <option value="">-- Henüz Usta Atanmadı --</option>
                  {employees &&
                    employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        👨‍🔧 {emp.firstName} {emp.lastName} ({emp.position || 'Teknisyen'})
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* Line Items & Direct Operations Studio Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100 gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-blue-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    İşlem Kalemleri, Hizmetler & Parçalar ({workOrder.items.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Aşağıdaki hızlı satırdan veya butonlardan doğrudan işleme yeni kalemler ekleyebilirsiniz.
                  </p>
                </div>
              </div>

              {!isDelivered && (
                <button
                  onClick={() => setIsAddItemOpen(true)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Detaylı Ekleme Modalı</span>
                </button>
              )}
            </div>

            {/* Quick 1-Click Operation & Expense Badges */}
            {!isDelivered && (
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 mr-1 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    Hızlı İşçilik / Bakım:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Periyodik Yağ & Filtre Değişimi');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Yağ & Filtre Değişimi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Ön Fren Balata Değişimi');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Ön Fren Balata
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Klima Gaz Dolumu & Kaçak Kontrolü');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Klima Gaz Dolumu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Ön Takım Kontrolü & Rot-Balans Ayarı');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Rot-Balans Ayarı
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Genel Mekanik Tamir & İşçilik');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Genel İşçilik
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 mr-1 flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5 text-rose-500" />
                    Dış Masraf & Torna:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Torna & Disk Taşlama Masrafı');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Torna / Taşlama
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.PRODUCT);
                      setInlineDescription('Dış Parçacıdan Alınan Parça');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Dıştan Parça Alımı
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Dış Kaporta & Boya İşçiliği');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Boya / Kaporta
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInlineType(ItemType.SERVICE);
                      setInlineDescription('Oto Çekici & Kurtarıcı Masrafı');
                      setInlineUnitPrice('');
                    }}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-bold text-[11px] transition-colors"
                  >
                    + Çekici Masrafı
                  </button>
                </div>
              </div>
            )}

            {/* In-Page Fast Add Bar */}
            {!isDelivered && !isCancelled && (
              <form onSubmit={handleInlineAddItem} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs">
                {error && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center justify-between font-bold text-xs animate-shake">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                      <span>{error}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setError(null)}
                      className="text-rose-500 hover:text-rose-800 text-[10px] uppercase font-black"
                    >
                      Kapat
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 font-bold">
                  <span className="text-slate-600">Eklemek İstediğiniz Türü Seçin:</span>
                  <button
                    type="button"
                    onClick={() => { setInlineType(ItemType.SERVICE); setInlineProductId(''); setInlineFromStock(true); }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      inlineType === ItemType.SERVICE
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    🛠️ Hizmet / İşçilik
                  </button>
                  <button
                    type="button"
                    onClick={() => setInlineType(ItemType.PRODUCT)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      inlineType === ItemType.PRODUCT
                        ? 'bg-amber-600 text-white shadow-2xs'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    📦 Yedek Parça
                  </button>

                  {/* Sadece PRODUCT tipinde kaynak seçimi */}
                  {inlineType === ItemType.PRODUCT && (
                    <div className="flex items-center gap-1 ml-2 bg-slate-100 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => { setInlineFromStock(true); setInlineProductId(''); setInlineDescription(''); setInlineUnitPrice(''); }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          inlineFromStock
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        📋 Stoktan Seç
                      </button>
                      <button
                        type="button"
                        onClick={() => { setInlineFromStock(false); setInlineProductId(''); setInlineDescription(''); setInlineUnitPrice(''); }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          !inlineFromStock
                            ? 'bg-rose-500 text-white'
                            : 'text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        🔧 Dışarıdan Alındı
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  {inlineType === ItemType.SERVICE ? (
                    <div className="sm:col-span-4">
                      <select
                        value={inlineServiceId}
                        onChange={(e) => {
                          setInlineServiceId(e.target.value);
                          const s = services.find((x) => x.id === e.target.value);
                          if (s) {
                            setInlineDescription(s.name);
                            setInlineUnitPrice(Number(s.defaultPrice));
                          }
                        }}
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white outline-none font-medium"
                      >
                        <option value="">-- Katalogdan Seçin veya Elle Yazın --</option>
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} (₺{Number(s.defaultPrice)})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : inlineFromStock ? (
                    /* Stoktan parça seçimi */
                    <div className="sm:col-span-4">
                      {(() => {
                        const sel = products.find((x) => x.id === inlineProductId);
                        const isLowStock = sel && Number(sel.currentStock) < inlineQty;
                        const isOutOfStock = sel && Number(sel.currentStock) <= 0;
                        return (
                          <>
                            <select
                              value={inlineProductId}
                              onChange={(e) => {
                                setInlineProductId(e.target.value);
                                const p = products.find((x) => x.id === e.target.value);
                                if (p) {
                                  setInlineDescription(`${p.name}${p.brand ? ` (${p.brand})` : ''}`);
                                  setInlineUnitPrice(Number(p.salePrice));
                                }
                              }}
                              className={`w-full p-2 border rounded-lg bg-white outline-none font-medium ${
                                isOutOfStock ? 'border-rose-400 bg-rose-50' : 'border-slate-300'
                              }`}
                            >
                              <option value="">-- Stoktan Seçin --</option>
                              {products.map((p) => (
                                <option key={p.id} value={p.id} disabled={Number(p.currentStock) <= 0}>
                                  {p.name} — Stok: {p.currentStock} {p.unit} (₺{Number(p.salePrice)})
                                  {Number(p.currentStock) <= 0 ? ' ⚠️ Tükendi' : ''}
                                </option>
                              ))}
                            </select>
                            {isOutOfStock && (
                              <p className="text-[11px] text-rose-600 font-bold mt-1 flex items-center gap-1">
                                ⚠️ Bu parça stokta yok! Dışarıdan alındı seçeneğini kullanın.
                              </p>
                            )}
                            {isLowStock && !isOutOfStock && (
                              <p className="text-[11px] text-amber-600 font-semibold mt-1">
                                ⚠️ Dikkat: Stokta {sel.currentStock} {sel.unit} var, siz {inlineQty} eklemek istiyorsunuz.
                              </p>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    /* Dışarıdan parça — stok düşmez */
                    <div className="sm:col-span-4">
                      <div className="p-2 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-700 font-semibold">
                        🔧 Dışarıdan alınan parça — stok hareketi oluşturulmayacak
                      </div>
                    </div>
                  )}

                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={inlineDescription}
                      onChange={(e) => setInlineDescription(e.target.value)}
                      placeholder="İşlem, Parça veya Masraf Açıklaması"
                      className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white font-medium"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      step="0.01"
                      value={inlineUnitPrice}
                      onChange={(e) => setInlineUnitPrice(e.target.value ? Number(e.target.value) : '')}
                      placeholder="Fiyatı (₺)"
                      className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white font-mono font-bold text-emerald-700"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <input
                      type="number"
                      min="1"
                      value={inlineQty}
                      onChange={(e) => setInlineQty(Number(e.target.value) || 1)}
                      className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white font-mono text-center font-bold"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center justify-center shadow-2xs transition-colors"
                      title="Kalemi Ekle"
                    >
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </form>
            )}


            {/* Table */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase">
                    <th className="py-3 px-4">Tür</th>
                    <th className="py-3 px-4">Açıklama</th>
                    <th className="py-3 px-4 text-center">Miktar</th>
                    {showFinance && <th className="py-3 px-4 text-right">Birim Fiyat</th>}
                    {showFinance && <th className="py-3 px-4 text-right">İskonto</th>}
                    {showFinance && <th className="py-3 px-4 text-center">KDV</th>}
                    {showFinance && <th className="py-3 px-4 text-right">Toplam</th>}
                    {!isDelivered && <th className="py-3 px-4 text-center w-12">Sil</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {workOrder.items.length === 0 ? (
                    <tr>
                      <td colSpan={showFinance ? 8 : 4} className="py-10 text-center text-slate-400">
                        Henüz hizmet veya parça eklenmedi. Yukarıdaki hızlı giriş barından ekleyebilirsiniz.
                      </td>
                    </tr>
                  ) : (
                    workOrder.items.map((item: any) => (
                      <tr key={item.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4">
                          {item.type === 'PRODUCT' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <Package className="h-3 w-3" /> Parça
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              <Wrench className="h-3 w-3" /> Hizmet
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {item.description}
                          {item.product?.sku && (
                            <span className="text-[10px] text-slate-400 font-mono block">SKU: {item.product.sku}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-800">
                          {Number(item.quantity)}
                        </td>
                        {showFinance && (
                          <td className="py-3 px-4 text-right font-mono text-slate-700">
                            {formatCurrency(item.unitPrice)}
                          </td>
                        )}
                        {showFinance && (
                          <td className="py-3 px-4 text-right font-mono text-slate-500">
                            {item.discount ? formatCurrency(item.discount) : '-'}
                          </td>
                        )}
                        {showFinance && (
                          <td className="py-3 px-4 text-center font-mono text-slate-500">
                            %{Number(item.taxRate || 20)}
                          </td>
                        )}
                        {showFinance && (
                          <td className="py-3 px-4 text-right font-mono font-black text-slate-900">
                            {formatCurrency(item.total)}
                          </td>
                        )}
                        {!isDelivered && (
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                              title="Kalemi Sil"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (1 Col) - Financials & Reporting Connection */}
        <div className="space-y-6">
          {/* Financial Calculation Box (Admin & Accountant Only) */}
          {showFinance && (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs text-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900 text-sm">Hesap & Ödeme Özeti</span>
                  <span className="font-mono text-[11px] text-slate-400">Server Doğrulamalı</span>
                </div>

                <div className="space-y-2 text-slate-600">
                  <div className="flex justify-between">
                    <span>Ara Toplam:</span>
                    <span className="font-mono font-bold text-slate-900">{formatCurrency(workOrder.subtotal)}</span>
                  </div>
                  {Number(workOrder.discount) > 0 && (
                    <div className="flex justify-between text-rose-600">
                      <span>İskonto:</span>
                      <span className="font-mono font-bold">-{formatCurrency(workOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>KDV (%20):</span>
                    <span className="font-mono font-bold text-slate-900">{formatCurrency(workOrder.tax)}</span>
                  </div>

                  <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-200 pt-2">
                    <span>Genel Toplam:</span>
                    <span className="font-mono text-base text-blue-600">{formatCurrency(workOrder.total)}</span>
                  </div>

                  <div className="flex justify-between text-emerald-700 font-semibold pt-1">
                    <span>Tahsil Edilen (Kasa):</span>
                    <span className="font-mono font-bold">{formatCurrency(workOrder.paidAmount)}</span>
                  </div>

                  <div className="flex justify-between text-slate-900 font-black border-t border-dashed border-slate-200 pt-2">
                    <span>Kalan Açık Bakiye:</span>
                    <span
                      className={`font-mono text-sm ${
                        Number(workOrder.balance) > 0 ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {formatCurrency(workOrder.balance)}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setIsPaymentOpen(true)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <Wallet className="h-4 w-4" />
                    <span>+ Ödeme / Tahsilat Al</span>
                  </button>
                </div>
              </div>

              {/* Financial Integration Info Card */}
              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl text-xs space-y-2 text-blue-950">
                <span className="font-bold flex items-center gap-1.5 text-blue-900">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  Finansal Raporlama Entegrasyonu
                </span>
                <p className="text-[11px] text-blue-800 leading-relaxed">
                  Bu iş emrinde yapılan tüm tahsilatlar anında <b>Kasa</b> defterine gelir olarak işlenir. Kullanılan yedek parçalar stoktan otomatik düşülür.
                </p>
                <div className="pt-1">
                  <Link
                    href="/finance"
                    className="font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 text-[11px] hover:underline"
                  >
                    <span>Kasa Hareketlerini Görüntüle</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </>
          )}

          {/* Quick Customer & Vehicle Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs text-xs space-y-4">
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Müşteri</span>
              <Link
                href={`/customers/${workOrder.customer.id}`}
                className="font-bold text-sm text-slate-900 hover:text-blue-600 block"
              >
                {workOrder.customer.firstName} {workOrder.customer.lastName}
              </Link>
              <p className="text-slate-500 font-mono mt-0.5">{workOrder.customer.phone}</p>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Araç</span>
              <Link
                href={`/vehicles/${workOrder.vehicle.id}`}
                className="font-mono font-bold text-xs bg-slate-900 text-white px-2 py-0.5 rounded inline-block mb-1"
              >
                {workOrder.vehicle.plate}
              </Link>
              <p className="font-bold text-slate-900">
                {workOrder.vehicle.brand} {workOrder.vehicle.model} ({workOrder.vehicle.modelYear || '-'})
              </p>
              {workOrder.vehicle.engine && (
                <p className="text-xs font-bold text-emerald-700 mt-1 flex items-center gap-1">
                  <span>⚡ Motor:</span> {workOrder.vehicle.engine}
                </p>
              )}
              {workOrder.vehicle.vin && (
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">VIN: {workOrder.vehicle.vin}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Line Item Modal */}
      <Modal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        title="İş Emrine Kalem / Parça Ekle"
        maxWidth="lg"
      >
        <form onSubmit={handleAddItem} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Item Category Selector Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => {
                setItemCategory('PRODUCT');
                setItemDescription('');
                setItemUnitPrice('');
              }}
              className={`flex-1 py-1.5 font-bold rounded-md transition-colors ${
                itemCategory === 'PRODUCT' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Stoktan Yedek Parça
            </button>
            <button
              type="button"
              onClick={() => {
                setItemCategory('SERVICE');
                setItemDescription('');
                setItemUnitPrice('');
              }}
              className={`flex-1 py-1.5 font-bold rounded-md transition-colors ${
                itemCategory === 'SERVICE' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Katalogdan Hizmet
            </button>
            <button
              type="button"
              onClick={() => {
                setItemCategory('LABOR');
                setSelectedProductId('');
                setSelectedServiceId('');
              }}
              className={`flex-1 py-1.5 font-bold rounded-md transition-colors ${
                itemCategory === 'LABOR' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Serbest İşçilik
            </button>
          </div>

          {/* If Product */}
          {itemCategory === 'PRODUCT' && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">Yedek Parça Seçin *</label>
              <select
                required
                value={selectedProductId}
                onChange={(e) => handleProductSelect(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- Parça Seçiniz --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku}) — Stok: {p.currentStock} {p.unit} — ₺{Number(p.salePrice).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* If Service */}
          {itemCategory === 'SERVICE' && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hizmet Seçin *</label>
              <select
                required
                value={selectedServiceId}
                onChange={(e) => handleServiceSelect(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- Hizmet Seçiniz --</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — ₺{Number(s.defaultPrice).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama / Başlık *</label>
            <input
              type="text"
              required
              value={itemDescription}
              onChange={(e) => setItemDescription(e.target.value)}
              placeholder="Örn: Castrol 5W-30 Motor Yağı veya Ön Balata Değişimi"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Miktar *</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={itemQty}
                onChange={(e) => setItemQty(Number(e.target.value))}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Birim Fiyat (₺) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={itemUnitPrice}
                onChange={(e) => setItemUnitPrice(e.target.value ? Number(e.target.value) : '')}
                placeholder="0.00"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">İskonto (₺)</label>
              <input
                type="number"
                step="0.01"
                value={itemDiscount}
                onChange={(e) => setItemDiscount(e.target.value ? Number(e.target.value) : 0)}
                placeholder="0.00"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">KDV Oranı (%)</label>
              <input
                type="number"
                value={itemTaxRate}
                onChange={(e) => setItemTaxRate(Number(e.target.value))}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddItemOpen(false)}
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
              <span>İş Emrine Ekle</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment Modal */}
      <Modal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        title="Ödeme / Tahsilat Kaydı"
        description={`${workOrder.orderNumber} nolu iş emri için tahsilat işlemi.`}
        maxWidth="md"
      >
        <form onSubmit={handleAddPayment} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Tahsil Edilen Tutar (₺) *</label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                step="0.01"
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value ? Number(e.target.value) : '')}
                placeholder="0.00"
                className="flex-1 p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono text-sm font-bold"
              />
              {Number(workOrder.balance) > 0 && (
                <button
                  type="button"
                  onClick={() => setPayAmount(Number(workOrder.balance))}
                  className="shrink-0 px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-700 font-bold text-[11px] rounded-lg transition-colors whitespace-nowrap"
                  title="Kalan bakiyenin tamamını gir"
                >
                  Hepsini Al
                </button>
              )}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Kalan Toplam Bakiye: <span className="font-bold text-rose-500">{formatCurrency(workOrder.balance)}</span>
            </span>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ödeme Yöntemi *</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white font-semibold"
            >
              <option value={PaymentMethod.CASH}>Nakit (Kasa Girişi)</option>
              <option value={PaymentMethod.CREDIT_CARD}>Kredi Kartı (POS)</option>
              <option value={PaymentMethod.DEBIT_CARD}>Banka Kartı</option>
              <option value={PaymentMethod.BANK_TRANSFER}>Havale / EFT</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama / Dekont Notu</label>
            <input
              type="text"
              value={payNote}
              onChange={(e) => setPayNote(e.target.value)}
              placeholder="Örn: Kredi kartı tek çekim tahsilat"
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
              <span>Ödemeyi Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delivery Modal */}
      <Modal
        isOpen={isDeliveryOpen}
        onClose={() => setIsDeliveryOpen(false)}
        title="Araç Müşteri Teslimatı"
        description="Aracı müşteriye teslim ederek iş emrini kapatın."
        maxWidth="md"
      >
        <form onSubmit={handleDelivery} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Teslim Eden Servis Danışmanı</label>
            <input
              type="text"
              value={deliveredBy}
              onChange={(e) => setDeliveredBy(e.target.value)}
              placeholder="Adı Soyadı"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Teslimat Notu</label>
            <textarea
              rows={2}
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          {Number(workOrder.balance) > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-[11px]">
              <span className="font-bold">Dikkat:</span> Bu aracın <b>{formatCurrency(workOrder.balance)}</b> açık bakiyesi bulunmaktadır. Teslimat sonrası cari hesaba borç olarak işlenecektir.
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsDeliveryOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Teslimatı Onayla</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Diagnosis Modal */}
      <Modal
        isOpen={isEditDiagOpen}
        onClose={() => setIsEditDiagOpen(false)}
        title="Usta Teşhisini Güncelle"
        maxWidth="md"
      >
        <form onSubmit={handleSaveDiagnosis} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Yapılan Teşhis ve İşlem Açıklaması</label>
            <textarea
              rows={4}
              value={diagnosisText}
              onChange={(e) => setDiagnosisText(e.target.value)}
              placeholder="Teşhis detayları..."
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditDiagOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg"
            >
              Kaydet
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Service Sheet / Invoice Modal */}
      <Modal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        title="Yazdırılabilir Servis Fişi"
        maxWidth="4xl"
      >
        <InvoicePrintView
          documentTitle="SERVİS KABUL & İŞ EMRİ FORMU"
          documentNumber={workOrder.orderNumber}
          date={workOrder.entryDate}
          deliveryDate={workOrder.deliveredAt || workOrder.estimatedDeliveryDate}
          companyInfo={{
            name: settings.company_name || 'OtoServisPro Oto Bakım & Servis Ltd. Şti.',
            phone: settings.company_phone || '0212 555 0123',
            email: settings.company_email || 'iletisim@otoservispro.com',
            address: settings.company_address || 'İkitelli OSB, Dolapdere Sanayi Sitesi No:45 İstanbul',
            taxOffice: settings.company_tax_office || 'İkitelli V.D.',
            taxNumber: settings.company_tax_number || '6450123890',
            iban: settings.company_iban || 'TR33 0006 2000 0001 2345 6789 01',
          }}
          customer={{
            name: `${workOrder.customer.firstName} ${workOrder.customer.lastName}`,
            phone: workOrder.customer.phone,
            email: workOrder.customer.email,
            address: workOrder.customer.address,
            taxNumber: workOrder.customer.taxNumber,
          }}
          vehicle={{
            plate: workOrder.vehicle.plate,
            vin: workOrder.vehicle.vin,
            brand: workOrder.vehicle.brand,
            model: workOrder.vehicle.model,
            modelYear: workOrder.vehicle.modelYear,
            engine: workOrder.vehicle.engine,
            mileage: workOrder.mileage,
            fuelLevel: workOrder.fuelLevel,
          }}
          mechanicName={
            workOrder.assignedEmployee
              ? `${workOrder.assignedEmployee.firstName} ${workOrder.assignedEmployee.lastName}`
              : null
          }
          customerComplaint={workOrder.customerComplaint}
          diagnosis={workOrder.diagnosis}
          items={workOrder.items}
          subtotal={Number(workOrder.subtotal)}
          discount={Number(workOrder.discount)}
          tax={Number(workOrder.tax)}
          total={Number(workOrder.total)}
          paidAmount={Number(workOrder.paidAmount)}
          balance={Number(workOrder.balance)}
          notes={workOrder.notes}
        />
      </Modal>

      {/* WhatsApp Notification Modal */}
      <Modal
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        title="Müşteriye WhatsApp Bildirimi Gönder"
        description={`${workOrder.customer?.firstName} ${workOrder.customer?.lastName} (${workOrder.customer?.phone}) müşterisine araç durum mesajı gönderin.`}
      >
        <div className="space-y-4 text-xs">
          <div>
            <span className="block font-bold text-slate-700 mb-1.5">Hazır Şablonlar:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setWhatsappMessage(
                    `Sayın ${workOrder.customer?.firstName} ${workOrder.customer?.lastName}, ${workOrder.vehicle?.plate} plakalı aracınız servisimize kabul edilmiş olup incelemeye alınmıştır. Gelişmelerden sizi haberdar edeceğiz.`
                  )
                }
                className="p-2 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-medium transition-colors"
              >
                🟢 <b>1. Kabul Edildi</b>
                <span className="block text-[10px] text-slate-500 mt-0.5">Araç kabul & inceleme başladı</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setWhatsappMessage(
                    `Sayın ${workOrder.customer?.firstName} ${workOrder.customer?.lastName}, ${workOrder.vehicle?.plate} plakalı aracınızın bakım/onarım işlemleri atölyemizde devam etmektedir.`
                  )
                }
                className="p-2 text-left bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-[11px] font-medium transition-colors text-blue-900"
              >
                🔵 <b>2. İşlemde / Bakımda</b>
                <span className="block text-[10px] text-blue-600 mt-0.5">Onarım devam ediyor</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setWhatsappMessage(
                    `Sayın ${workOrder.customer?.firstName} ${workOrder.customer?.lastName}, ${workOrder.vehicle?.plate} plakalı aracınız için gerekli yedek parçanın temini beklenmektedir. Parça ulaştığında işleme devam edilecektir.`
                  )
                }
                className="p-2 text-left bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg text-[11px] font-medium transition-colors text-purple-900"
              >
                🟣 <b>3. Parça Bekleniyor</b>
                <span className="block text-[10px] text-purple-600 mt-0.5">Yedek parça siparişi</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setWhatsappMessage(
                    `Sayın ${workOrder.customer?.firstName} ${workOrder.customer?.lastName}, ${workOrder.vehicle?.plate} plakalı aracınızın tüm bakım/onarım işlemleri tamamlanmış olup teslim almaya hazırdır. Kalan Tutar: ${formatCurrency(workOrder.balance)}. Bizi tercih ettiğiniz için teşekkür ederiz.`
                  )
                }
                className="p-2 text-left bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[11px] font-medium transition-colors text-emerald-900"
              >
                ✅ <b>4. Araç Hazır (Teslim Alabilirsiniz)</b>
                <span className="block text-[10px] text-emerald-600 mt-0.5">İşlemler bitti, araç teslimi</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Gönderilecek Mesaj Metni (Düzenleyebilirsiniz):
            </label>
            <textarea
              rows={4}
              value={whatsappMessage}
              onChange={(e) => setWhatsappMessage(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-emerald-500 font-medium text-xs leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <span className="text-[11px] text-slate-500">
              Müşteri Tel: <b>{workOrder.customer?.phone || 'Telefon yok'}</b>
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsWhatsAppOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleSendWhatsApp}
                disabled={!workOrder.customer?.phone || !whatsappMessage.trim()}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-lg flex items-center gap-2 shadow-sm transition-all"
              >
                <Send className="h-4 w-4" />
                <span>WhatsApp İle Gönder ➔</span>
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
