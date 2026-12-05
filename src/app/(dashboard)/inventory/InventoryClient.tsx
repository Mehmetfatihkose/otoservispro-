'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Package,
  Search,
  PlusCircle,
  Barcode,
  AlertTriangle,
  ChevronRight,
  Loader2,
  AlertCircle,
  Printer,
  Pencil,
  ChevronDown,
  ChevronUp,
  Zap,
  Trash2,
  Eye,
  History,
  ArrowUpDown,
} from 'lucide-react';
import { createProduct, updateProduct, createStockMovement, deleteProduct } from '@/actions/inventory';
import { useTransition } from 'react';
import { Modal } from '@/components/ui/Modal';
import { BarcodeLabel } from '@/components/barcode/BarcodeLabel';
import { formatCurrency } from '@/lib/formatters';
import { canViewFinance } from '@/lib/rbac';
import { StockMovementType } from '@/types';

interface InventoryClientProps {
  initialProducts: any[];
  categories: any[];
  suppliers: any[];
  initialSearch?: string;
  initialCategory?: string;
  initialCritical?: boolean;
  userRole?: string;
}

/** Harekette birim maliyet gösterilmeli mi? */
function showUnitCostFor(type: StockMovementType) {
  return type === StockMovementType.PURCHASE || type === StockMovementType.RETURN;
}

/** Hareket tipi stok azaltıyor mu? */
function isDecreasingType(type: StockMovementType) {
  return (
    type === StockMovementType.SALE ||
    type === StockMovementType.DAMAGE
  );
}

/** Rastgele PRD-XXXXXX SKU üretir */
function generateSku() {
  return 'PRD-' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

export default function InventoryClient({
  initialProducts,
  categories,
  suppliers,
  initialSearch = '',
  initialCategory = 'ALL',
  initialCritical = false,
  userRole,
}: InventoryClientProps) {
  const showFinance = canViewFinance(userRole);
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [criticalOnly, setCriticalOnly] = useState(initialCritical);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isMovementOpen, setIsMovementOpen] = useState(false);
  const [isLabelOpen, setIsLabelOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Collapsible advanced section in create form
  const [showAdvanced, setShowAdvanced] = useState(false);

  // ── Create Form State ──────────────────────────────────
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [unit, setUnit] = useState('ADET');
  const [purchasePrice, setPurchasePrice] = useState<number | ''>('');
  const [salePrice, setSalePrice] = useState<number | ''>('');
  const [taxRate, setTaxRate] = useState(20);
  const [initialStock, setInitialStock] = useState<number | ''>(0);
  const [minStock, setMinStock] = useState<number | ''>(5);
  const [shelf, setShelf] = useState('');
  const [description, setDescription] = useState('');

  // ── Edit Form State ────────────────────────────────────
  const [editName, setEditName] = useState('');
  const [editSku, setEditSku] = useState('');
  const [editBarcode, setEditBarcode] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editSupplierId, setEditSupplierId] = useState('');
  const [editUnit, setEditUnit] = useState('ADET');
  const [editPurchasePrice, setEditPurchasePrice] = useState<number | ''>('');
  const [editSalePrice, setEditSalePrice] = useState<number | ''>('');
  const [editTaxRate, setEditTaxRate] = useState(20);
  const [editMinStock, setEditMinStock] = useState<number | ''>(5);
  const [editShelf, setEditShelf] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // ── Movement Form State ────────────────────────────────
  const [moveType, setMoveType] = useState<StockMovementType>(StockMovementType.PURCHASE);
  const [moveQuantity, setMoveQuantity] = useState<number | ''>('');
  const [moveTargetStock, setMoveTargetStock] = useState<number | ''>('');
  const [moveUnitCost, setMoveUnitCost] = useState<number | ''>('');
  const [moveNote, setMoveNote] = useState('');

  // ── Debounce arama ─────────────────────────────────────
  const pushFilter = (search: string, cat: string, critical: boolean) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (cat !== 'ALL') params.set('categoryId', cat);
    if (critical) params.set('criticalOnly', 'true');
    router.push(`/inventory?${params.toString()}`);
  };

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      pushFilter(val, category, criticalOnly);
    }, 400);
  };

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    pushFilter(searchTerm, val, criticalOnly);
  };

  const handleCriticalToggle = () => {
    const next = !criticalOnly;
    setCriticalOnly(next);
    pushFilter(searchTerm, category, next);
  };

  // ── Create ─────────────────────────────────────────────
  const resetCreateForm = () => {
    setName(''); setSku(''); setBarcode(''); setBrand('');
    setCategoryId(''); setSupplierId(''); setUnit('ADET');
    setPurchasePrice(''); setSalePrice(''); setTaxRate(20);
    setInitialStock(0); setMinStock(5); setShelf(''); setDescription('');
    setShowAdvanced(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createProduct({
      name,
      sku,
      barcode: barcode || undefined,
      brand: brand || undefined,
      categoryId: categoryId || undefined,
      supplierId: supplierId || undefined,
      unit,
      purchasePrice: purchasePrice !== '' ? Number(purchasePrice) : 0,
      salePrice: Number(salePrice),
      taxRate: Number(taxRate),
      initialStock: initialStock ? Number(initialStock) : 0,
      minStock: minStock ? Number(minStock) : 5,
      shelf: shelf || undefined,
      description: description || undefined,
    });

    if (res.success) {
      setIsCreateOpen(false);
      resetCreateForm();
      router.refresh();
    } else {
      setError(res.error || 'Parça kaydedilirken hata oluştu.');
    }
    setLoading(false);
  };

  // ── Edit ───────────────────────────────────────────────
  const openEditModal = (product: any) => {
    setSelectedProduct(product);
    setEditName(product.name || '');
    setEditSku(product.sku || '');
    setEditBarcode(product.barcode || '');
    setEditBrand(product.brand || '');
    setEditCategoryId(product.categoryId || '');
    setEditSupplierId(product.supplierId || '');
    setEditUnit(product.unit || 'ADET');
    setEditPurchasePrice(Number(product.purchasePrice));
    setEditSalePrice(Number(product.salePrice));
    setEditTaxRate(Number(product.taxRate ?? 20));
    setEditMinStock(Number(product.minStock ?? 5));
    setEditShelf(product.shelf || '');
    setEditDescription(product.description || '');
    setError(null);
    setIsEditOpen(true);
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setLoading(true);
    setError(null);

    const res = await updateProduct(selectedProduct.id, {
      name: editName,
      sku: editSku,
      barcode: editBarcode || undefined,
      brand: editBrand || undefined,
      categoryId: editCategoryId || undefined,
      supplierId: editSupplierId || undefined,
      unit: editUnit,
      purchasePrice: editPurchasePrice !== '' ? Number(editPurchasePrice) : Number(selectedProduct.purchasePrice || 0),
      salePrice: Number(editSalePrice),
      taxRate: Number(editTaxRate),
      minStock: Number(editMinStock),
      shelf: editShelf || undefined,
      description: editDescription || undefined,
    });

    if (res.success) {
      setIsEditOpen(false);
      setSelectedProduct(null);
      router.refresh();
    } else {
      setError(res.error || 'Parça güncellenirken hata oluştu.');
    }
    setLoading(false);
  };

  // ── Movement ───────────────────────────────────────────
  const openMovementModal = (product: any) => {
    setSelectedProduct(product);
    setMoveType(StockMovementType.PURCHASE);
    setMoveUnitCost(showFinance ? Number(product.purchasePrice) : '');
    setMoveQuantity('');
    setMoveTargetStock('');
    setMoveNote('');
    setError(null);
    setIsMovementOpen(true);
  };

  const handleMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    setLoading(true);
    setError(null);

    const isAdjustment = moveType === StockMovementType.ADJUSTMENT;

    const res = await createStockMovement({
      productId: selectedProduct.id,
      type: moveType,
      quantity: isAdjustment ? 0 : Number(moveQuantity),
      targetStock: isAdjustment ? Number(moveTargetStock) : undefined,
      unitCost: showUnitCostFor(moveType) && moveUnitCost !== '' ? Number(moveUnitCost) : undefined,
      note: moveNote,
    });

    if (res.success) {
      setIsMovementOpen(false);
      setSelectedProduct(null);
      setMoveQuantity('');
      setMoveTargetStock('');
      setMoveUnitCost('');
      setMoveNote('');
      router.refresh();
    } else {
      setError(res.error || 'Stok hareketi işlenemedi.');
    }
    setLoading(false);
  };

  // ── Label ──────────────────────────────────────────────
  const openLabelModal = (product: any) => {
    setSelectedProduct(product);
    setIsLabelOpen(true);
  };

  // ── Delete ─────────────────────────────────────────────
  const [isPending, startTransition] = useTransition();
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleDelete = (productId: string) => {
    startTransition(async () => {
      const res = await deleteProduct(productId);
      if (res.success) {
        setDeleteConfirmId(null);
        router.refresh();
      } else {
        setError(res.error || 'Ürün silinirken hata oluştu.');
      }
    });
  };

  // ── Mevcut stok rengi ──────────────────────────────────
  const stockBadgeClass = (p: any) => {
    const isCritical = Number(p.currentStock) <= Number(p.minStock);
    return isCritical
      ? 'bg-rose-100 text-rose-700 border border-rose-200 animate-pulse'
      : 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Package className="h-6 w-6 text-blue-600" />
            Yedek Parça & Stok Yönetimi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Oto servis yedek parça envanteri, raf konumları, barkodlar ve stok hareketleri.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/barcode"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
          >
            <Barcode className="h-4 w-4" />
            <span>Barkod İstasyonu</span>
          </Link>
          <button
            onClick={() => { resetCreateForm(); setIsCreateOpen(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Yeni Parça Ekle</span>
          </button>
        </div>
      </div>

      {/* Filter Bar — arama debounce, kategori anında tetikler, buton yok */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Ürün adı, SKU, Barkod, Marka veya Raf kodu ile arayın..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-lg text-xs outline-none transition-all"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          </div>

          <div className="flex gap-2 shrink-0">
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-700 outline-none"
            >
              <option value="ALL">Tüm Kategoriler</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleCriticalToggle}
              className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                criticalOnly
                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              <span>Kritik Stok</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Table & Mobile Cards */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Mobile Product Cards (Screens < md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {initialProducts.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Kriterlere uygun parça bulunamadı.
            </div>
          ) : (
            initialProducts.map((p) => {
              const isCritical = Number(p.currentStock) <= Number(p.minStock);
              return (
                <div key={p.id} className="p-4 space-y-3 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/inventory/${p.id}`}
                        className="font-bold text-sm text-slate-900 hover:text-blue-600 block"
                      >
                        {p.name}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400 font-mono">
                        <span>SKU: {p.sku}</span>
                        {p.shelf && (
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px]">
                            Raf: {p.shelf}
                          </span>
                        )}
                      </div>
                    </div>
                    {isCritical ? (
                      <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 animate-pulse">
                        <AlertTriangle className="h-3 w-3" />
                        Kritik
                      </span>
                    ) : (
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                        Yeterli
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Mevcut Stok</span>
                      <span
                        className={`font-mono font-bold text-sm ${
                          isCritical ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {p.currentStock} {p.unit}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Satış Fiyatı</span>
                      <span className="font-mono font-bold text-sm text-slate-900">
                        {formatCurrency(p.salePrice)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openMovementModal(p)}
                      className="py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <ArrowUpDown className="h-3.5 w-3.5" />
                      <span>Stok Hareketi</span>
                    </button>
                    <Link
                      href={`/inventory/${p.id}`}
                      className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>Detay</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View (Screens >= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Yedek Parça Adı</th>
                <th className="py-3.5 px-4">SKU / Barkod</th>
                <th className="py-3.5 px-4">Kategori & Marka</th>
                <th className="py-3.5 px-4 text-center">Raf</th>
                <th className="py-3.5 px-4 text-right">
                  {showFinance ? 'Alış / Satış (₺)' : 'Birim Fiyat'}
                </th>
                <th className="py-3.5 px-4 text-center">Mevcut Stok</th>
                <th className="py-3.5 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Kriterlere uygun parça bulunamadı.
                  </td>
                </tr>
              ) : (
                initialProducts.map((p) => {
                  const isCritical = Number(p.currentStock) <= Number(p.minStock);

                  return (
                    <tr key={p.id} className="hover:bg-blue-50/40 transition-colors group">
                      <td className="py-3.5 px-4">
                        <Link href={`/inventory/${p.id}`} className="block group-hover:text-blue-600">
                          <span className="font-bold text-slate-900">
                            {p.name}
                          </span>
                          {p.description && (
                            <span className="text-[11px] text-slate-400 line-clamp-1 block">
                              {p.description}
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <div className="font-bold text-slate-800">{p.sku}</div>
                        {p.barcode && (
                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Barcode className="h-3 w-3" />
                            <span>{p.barcode}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block">
                          {p.category?.name || 'Genel'}
                        </span>
                        <span className="text-[11px] text-slate-400">{p.brand || '-'}</span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-600">
                        {p.shelf ? (
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                            {p.shelf}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono">
                        <div className="font-bold text-slate-900">{formatCurrency(p.salePrice)}</div>
                        {showFinance && (
                          <div className="text-[10px] text-slate-400">
                            Alış: {formatCurrency(p.purchasePrice)}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`font-mono font-bold px-2.5 py-1 rounded-full text-xs ${stockBadgeClass(p)}`}
                        >
                          {Number(p.currentStock)} {p.unit}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                          Min: {Number(p.minStock)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/inventory/${p.id}`}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
                            title="Detay & Hareket Geçmişi"
                          >
                            <History className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            onClick={() => openLabelModal(p)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
                            title="Barkod Etiketi"
                          >
                            <Barcode className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
                            title="Düzenle"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => openMovementModal(p)}
                            className="px-2 py-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-bold rounded text-[11px] transition-colors"
                          >
                            Stok
                          </button>
                          {deleteConfirmId === p.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(p.id)}
                                disabled={isPending}
                                className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded text-[11px] transition-colors"
                              >
                                {isPending ? '...' : 'Evet'}
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded text-[11px] transition-colors"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(p.id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded transition-colors"
                              title="Sil"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Create Product Modal ── */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Yeni Yedek Parça Tanımla"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Zorunlu alanlar */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Ürün / Parça Adı *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: Castrol Edge 5W-30 LL 4L"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">SKU Kodu *</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="OIL-CAS-5W30-4L"
                  className="flex-1 p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold uppercase"
                />
                <button
                  type="button"
                  onClick={() => setSku(generateSku())}
                  className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold border border-slate-300 transition-colors flex items-center gap-1 shrink-0"
                  title="Otomatik SKU üret"
                >
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  <span>Oto</span>
                </button>
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Birim</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value="ADET">Adet</option>
                <option value="TAKIM">Takım</option>
                <option value="LITRE">Litre</option>
                <option value="SET">Set</option>
                <option value="METRE">Metre</option>
              </select>
            </div>
          </div>

          <div className={`grid ${showFinance ? 'grid-cols-3' : 'grid-cols-2'} gap-3`}>
            {showFinance && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">Alış Fiyatı (₺) *</label>
                <input
                  type="number"
                  step="0.01"
                  required={showFinance}
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value ? Number(e.target.value) : '')}
                  placeholder="0.00"
                  className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
                />
              </div>
            )}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Satış Fiyatı (₺) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value ? Number(e.target.value) : '')}
                placeholder="0.00"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Başlangıç Stoğu</label>
              <input
                type="number"
                value={initialStock}
                onChange={(e) => setInitialStock(e.target.value ? Number(e.target.value) : 0)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          {/* Gelişmiş alanlar — collapsible */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold transition-colors"
            >
              <span>Gelişmiş Seçenekler (Barkod, Kategori, Raf…)</span>
              {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showAdvanced && (
              <div className="p-4 space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Barkod (EAN / CODE128)</label>
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="8690123456011"
                    className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Marka</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="Castrol, Bosch vb."
                      className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Kategori</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
                    >
                      <option value="">-- Seçin --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tedarikçi</label>
                    <select
                      value={supplierId}
                      onChange={(e) => setSupplierId(e.target.value)}
                      className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
                    >
                      <option value="">-- Seçin --</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.companyName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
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
                    <label className="block font-bold text-slate-700 mb-1">Kritik Stok Uyarısı</label>
                    <input
                      type="number"
                      value={minStock}
                      onChange={(e) => setMinStock(e.target.value ? Number(e.target.value) : 5)}
                      className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Raf Kodu</label>
                    <input
                      type="text"
                      value={shelf}
                      onChange={(e) => setShelf(e.target.value.toUpperCase())}
                      placeholder="Örn: A-02-04"
                      className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Açıklama / Uyumlu Modeller</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Örn: VW Golf 7, Passat B8 1.6 TDI motorlar ile tam uyumlu yağ filtresi."
                    className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}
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
              <span>Parçayı Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Edit Product Modal ── */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Parça Bilgilerini Düzenle"
        description={selectedProduct ? `${selectedProduct.name} · SKU: ${selectedProduct.sku}` : ''}
        maxWidth="lg"
      >
        <form onSubmit={handleEdit} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ürün / Parça Adı *</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">SKU Kodu *</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={editSku}
                  onChange={(e) => setEditSku(e.target.value.toUpperCase())}
                  className="flex-1 p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold uppercase"
                />
                <button
                  type="button"
                  onClick={() => setEditSku(generateSku())}
                  className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold border border-slate-300 transition-colors flex items-center gap-1 shrink-0"
                >
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                </button>
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Barkod</label>
              <input
                type="text"
                value={editBarcode}
                onChange={(e) => setEditBarcode(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Marka</label>
              <input
                type="text"
                value={editBrand}
                onChange={(e) => setEditBrand(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Kategori</label>
              <select
                value={editCategoryId}
                onChange={(e) => setEditCategoryId(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- Seçin --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tedarikçi</label>
              <select
                value={editSupplierId}
                onChange={(e) => setEditSupplierId(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- Seçin --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.companyName}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={`grid ${showFinance ? 'grid-cols-4' : 'grid-cols-3'} gap-3`}>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Birim</label>
              <select
                value={editUnit}
                onChange={(e) => setEditUnit(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white"
              >
                <option value="ADET">Adet</option>
                <option value="TAKIM">Takım</option>
                <option value="LITRE">Litre</option>
                <option value="SET">Set</option>
                <option value="METRE">Metre</option>
              </select>
            </div>
            {showFinance && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">Alış Fiyatı (₺) *</label>
                <input
                  type="number"
                  step="0.01"
                  required={showFinance}
                  value={editPurchasePrice}
                  onChange={(e) => setEditPurchasePrice(e.target.value ? Number(e.target.value) : '')}
                  className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
                />
              </div>
            )}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Satış Fiyatı (₺) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={editSalePrice}
                onChange={(e) => setEditSalePrice(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">KDV (%)</label>
              <input
                type="number"
                value={editTaxRate}
                onChange={(e) => setEditTaxRate(Number(e.target.value))}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Kritik Stok Uyarısı</label>
              <input
                type="number"
                value={editMinStock}
                onChange={(e) => setEditMinStock(e.target.value ? Number(e.target.value) : 5)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Raf Kodu</label>
              <input
                type="text"
                value={editShelf}
                onChange={(e) => setEditShelf(e.target.value.toUpperCase())}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama / Uyumlu Modeller</label>
            <textarea
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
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
              <span>Değişiklikleri Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Stock Movement Modal ── */}
      <Modal
        isOpen={isMovementOpen}
        onClose={() => setIsMovementOpen(false)}
        title="Stok Giriş / Çıkış Hareketi İşle"
        description={selectedProduct ? `${selectedProduct.name} (${selectedProduct.sku})` : ''}
        maxWidth="md"
      >
        {/* Mevcut stok — büyük badge */}
        {selectedProduct && (
          <div className="flex items-center justify-between mb-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-600">Mevcut Stok:</span>
            <span
              className={`font-mono font-black text-lg px-4 py-1 rounded-full ${
                Number(selectedProduct.currentStock) <= Number(selectedProduct.minStock)
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {Number(selectedProduct.currentStock)} {selectedProduct.unit}
            </span>
          </div>
        )}

        <form onSubmit={handleMovement} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Hareket Türü *</label>
            <select
              value={moveType}
              onChange={(e) => {
                const t = e.target.value as StockMovementType;
                setMoveType(t);
                // Alış tipinde varsayılan birim maliyet doldur
                if (showUnitCostFor(t) && selectedProduct) {
                  setMoveUnitCost(Number(selectedProduct.purchasePrice));
                } else {
                  setMoveUnitCost('');
                }
                // Miktar alanını sıfırla
                setMoveQuantity('');
                setMoveTargetStock('');
              }}
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white font-semibold"
            >
              <option value={StockMovementType.PURCHASE}>📦 Alış / Depo Girişi (+)</option>
              <option value={StockMovementType.SALE}>🛒 Doğrudan Perakende Satış (-)</option>
              <option value={StockMovementType.RETURN}>↩️ İade Girişi (+)</option>
              <option value={StockMovementType.DAMAGE}>🗑️ Fire / Hasarlı Çıkış (-)</option>
              <option value={StockMovementType.ADJUSTMENT}>⚖️ Sayım Düzeltme (Hedef Stok)</option>
            </select>
          </div>

          {/* ADJUSTMENT — hedef stok girişi */}
          {moveType === StockMovementType.ADJUSTMENT ? (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Hedef Stok Miktarı *
                <span className="ml-1 text-slate-400 font-normal">
                  (sayımda kaç adet var?)
                </span>
              </label>
              <input
                type="number"
                step="1"
                min="0"
                required
                value={moveTargetStock}
                onChange={(e) => setMoveTargetStock(e.target.value ? Number(e.target.value) : '')}
                placeholder={selectedProduct ? `Mevcut: ${selectedProduct.currentStock}` : '0'}
                className="w-full p-2.5 border border-blue-300 rounded-lg outline-none focus:border-blue-500 font-mono text-sm font-bold"
              />
              {moveTargetStock !== '' && selectedProduct && (
                <p className="text-[11px] mt-1 font-mono font-bold">
                  {Number(moveTargetStock) > Number(selectedProduct.currentStock) ? (
                    <span className="text-emerald-600">
                      +{Number(moveTargetStock) - Number(selectedProduct.currentStock)} {selectedProduct.unit} eklenecek
                    </span>
                  ) : Number(moveTargetStock) < Number(selectedProduct.currentStock) ? (
                    <span className="text-rose-600">
                      -{Number(selectedProduct.currentStock) - Number(moveTargetStock)} {selectedProduct.unit} düşülecek
                    </span>
                  ) : (
                    <span className="text-slate-400">Stok değişmeyecek</span>
                  )}
                </p>
              )}
            </div>
          ) : (
            /* Diğer tipler — normal miktar */
            <div>
              <label className="block font-bold text-slate-700 mb-1">Miktar *</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={moveQuantity}
                onChange={(e) => setMoveQuantity(e.target.value ? Number(e.target.value) : '')}
                placeholder="10"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono text-sm font-bold"
              />
              {isDecreasingType(moveType) && selectedProduct && (
                <p className="text-[11px] text-slate-400 mt-1 font-mono">
                  Mevcut: {selectedProduct.currentStock} {selectedProduct.unit} — En fazla bu kadar çıkartabilirsiniz
                </p>
              )}
            </div>
          )}

          {/* Birim maliyet — sadece Alış ve İade'de ve yetkili ise göster */}
          {showFinance && showUnitCostFor(moveType) && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">Birim Maliyet (₺)</label>
              <input
                type="number"
                step="0.01"
                value={moveUnitCost}
                onChange={(e) => setMoveUnitCost(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama / Fatura No</label>
            <input
              type="text"
              value={moveNote}
              onChange={(e) => setMoveNote(e.target.value)}
              placeholder="Örn: Fatura No: 2026-8941 veya Sayım farkı"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsMovementOpen(false)}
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
              <span>Hareketi İşle</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Barcode Label Modal ── */}
      <Modal
        isOpen={isLabelOpen}
        onClose={() => setIsLabelOpen(false)}
        title="Barkod Etiketi Yazdır"
        maxWidth="md"
      >
        {selectedProduct && (
          <div className="space-y-6 text-center">
            <div className="flex justify-center p-4 bg-slate-50 rounded-xl border border-slate-200">
              <BarcodeLabel
                value={selectedProduct.barcode || selectedProduct.sku}
                productName={selectedProduct.name}
                sku={selectedProduct.sku}
                price={Number(selectedProduct.salePrice)}
              />
            </div>

            <div className="flex justify-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                <span>Etiketi Yazdır</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
