'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { StockMovementType, NotificationType, WorkOrderStatus, TransactionType } from '@prisma/client';
import { revalidatePath } from 'next/cache';

import { sanitizeData } from '@/lib/utils';

export async function getProducts(search?: string, categoryId?: string, criticalOnly?: boolean) {
  const where: any = {
    deletedAt: null,
  };

  if (categoryId && categoryId !== 'ALL') {
    where.categoryId = categoryId;
  }

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { sku: { contains: term, mode: 'insensitive' } },
      { barcode: { contains: term, mode: 'insensitive' } },
      { brand: { contains: term, mode: 'insensitive' } },
      { shelf: { contains: term, mode: 'insensitive' } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      category: true,
      supplier: true,
    },
  });

  const filtered = criticalOnly
    ? products.filter((p) => Number(p.currentStock) <= Number(p.minStock))
    : products;

  return sanitizeData(filtered);
}

export async function getProductById(id: string) {
  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: true,
      supplier: true,
      stockMovements: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          createdBy: { select: { name: true, email: true } },
        },
      },
    },
  });

  return sanitizeData(product);
}

export async function getCategories() {
  const categories = await prisma.productCategory.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return sanitizeData(categories);
}

export async function getProductByBarcode(barcode: string) {
  const clean = barcode.trim();
  const product = await prisma.product.findFirst({
    where: {
      deletedAt: null,
      OR: [{ barcode: clean }, { sku: clean }],
    },
    include: {
      category: true,
    },
  });

  return sanitizeData(product);
}

export async function createProduct(data: {
  name: string;
  sku: string;
  barcode?: string;
  brand?: string;
  categoryId?: string;
  supplierId?: string;
  unit?: string;
  purchasePrice: number;
  salePrice: number;
  taxRate?: number;
  initialStock?: number;
  minStock?: number;
  maxStock?: number;
  shelf?: string;
  description?: string;
}) {
  const session = await requireAuth();

  if (!data.name || !data.sku || data.purchasePrice === undefined || data.salePrice === undefined) {
    return { success: false, error: 'Ürün adı, SKU, alış ve satış fiyatı zorunludur.' };
  }

  const cleanSku = data.sku.trim().toUpperCase();

  const existingSku = await prisma.product.findFirst({
    where: { sku: cleanSku, deletedAt: null },
  });
  if (existingSku) {
    return { success: false, error: 'Bu SKU koduna sahip bir ürün zaten mevcut.' };
  }

  if (data.barcode && data.barcode.trim()) {
    const cleanBarcode = data.barcode.trim();
    const existingBarcode = await prisma.product.findFirst({
      where: { barcode: cleanBarcode, deletedAt: null },
    });
    if (existingBarcode) {
      return { success: false, error: 'Bu barkoda sahip bir ürün zaten mevcut.' };
    }
  }

  const initialQty = data.initialStock ? Number(data.initialStock) : 0;

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        name: data.name.trim(),
        sku: cleanSku,
        barcode: data.barcode?.trim() || null,
        brand: data.brand?.trim() || null,
        categoryId: data.categoryId || null,
        supplierId: data.supplierId || null,
        unit: data.unit?.trim() || 'ADET',
        purchasePrice: data.purchasePrice,
        salePrice: data.salePrice,
        taxRate: data.taxRate !== undefined ? data.taxRate : 20,
        currentStock: initialQty,
        minStock: data.minStock !== undefined ? data.minStock : 5,
        maxStock: data.maxStock ? data.maxStock : null,
        shelf: data.shelf?.trim() || null,
        description: data.description?.trim() || null,
      },
    });

    if (initialQty > 0) {
      await tx.stockMovement.create({
        data: {
          productId: product.id,
          type: StockMovementType.PURCHASE,
          quantity: initialQty,
          unitCost: data.purchasePrice,
          note: 'İlk stok girişi / açılış bakiyesi',
          createdById: session.userId,
        },
      });
    }

    return product;
  });

  await logAudit({
    userId: session.userId,
    action: 'CREATE_PRODUCT',
    entity: 'Product',
    entityId: result.id,
    newValue: result,
  });

  revalidatePath('/inventory');
  revalidatePath('/barcode');
  return { success: true, data: sanitizeData(result) };
}

export async function updateProduct(
  id: string,
  data: {
    name: string;
    sku: string;
    barcode?: string;
    brand?: string;
    categoryId?: string;
    supplierId?: string;
    unit?: string;
    purchasePrice: number;
    salePrice: number;
    taxRate?: number;
    minStock?: number;
    maxStock?: number;
    shelf?: string;
    description?: string;
    isActive?: boolean;
  }
) {
  const session = await requireAuth();

  const old = await prisma.product.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Ürün bulunamadı.' };

  const cleanSku = data.sku.trim().toUpperCase();

  const duplicateSku = await prisma.product.findFirst({
    where: { sku: cleanSku, id: { not: id }, deletedAt: null },
  });
  if (duplicateSku) {
    return { success: false, error: 'Bu SKU kodu başka bir üründe kullanılıyor.' };
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      name: data.name.trim(),
      sku: cleanSku,
      barcode: data.barcode?.trim() || null,
      brand: data.brand?.trim() || null,
      categoryId: data.categoryId || null,
      supplierId: data.supplierId || null,
      unit: data.unit?.trim() || old.unit,
      purchasePrice: data.purchasePrice,
      salePrice: data.salePrice,
      taxRate: data.taxRate !== undefined ? data.taxRate : old.taxRate,
      minStock: data.minStock !== undefined ? data.minStock : old.minStock,
      maxStock: data.maxStock !== undefined ? data.maxStock : old.maxStock,
      shelf: data.shelf?.trim() || null,
      description: data.description?.trim() || null,
      isActive: data.isActive !== undefined ? data.isActive : old.isActive,
    },
  });

  await logAudit({
    userId: session.userId,
    action: 'UPDATE_PRODUCT',
    entity: 'Product',
    entityId: id,
    oldValue: old,
    newValue: updated,
  });

  revalidatePath('/inventory');
  revalidatePath(`/inventory/${id}`);
  return { success: true, data: sanitizeData(updated) };
}

export async function createStockMovement(data: {
  productId: string;
  type: StockMovementType;
  quantity: number;
  /** ADJUSTMENT tipi için: hedef stok miktarı (mevcut stoktan fark hesaplanır) */
  targetStock?: number;
  unitCost?: number;
  note?: string;
  referenceType?: string;
  referenceId?: string;
}) {
  const session = await requireAuth();

  const qty = Number(data.quantity);
  // ADJUSTMENT tipi targetStock ile çalışabilir, quantity 0 olabilir
  if (data.type !== StockMovementType.ADJUSTMENT && (isNaN(qty) || qty <= 0)) {
    return { success: false, error: 'Geçerli bir miktar giriniz.' };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: data.productId },
      });

      if (!product || product.deletedAt) {
        throw new Error('Ürün bulunamadı.');
      }

      let delta = 0;
      let actualQty = qty;

      // Increasing stock
      if (
        data.type === StockMovementType.PURCHASE ||
        data.type === StockMovementType.RETURN
      ) {
        delta = qty;
      } else if (
        data.type === StockMovementType.SALE ||
        data.type === StockMovementType.SERVICE_USAGE ||
        data.type === StockMovementType.DAMAGE
      ) {
        // Decreasing stock
        if (Number(product.currentStock) < qty) {
          throw new Error(`Yetersiz stok! Mevcut: ${product.currentStock} ${product.unit}, İstenen: ${qty} ${product.unit}`);
        }
        delta = -qty;
      } else if (data.type === StockMovementType.ADJUSTMENT) {
        // Sayım Düzeltme: targetStock verilmişse hedef stoka göre delta hesapla
        if (data.targetStock !== undefined) {
          const target = Number(data.targetStock);
          if (isNaN(target) || target < 0) {
            throw new Error('Geçerli bir hedef stok miktarı giriniz.');
          }
          delta = target - Number(product.currentStock);
          actualQty = Math.abs(delta); // harekette kayıt için mutlak değer
        } else {
          // Eski davranış: imzalı miktar (pozitif = ekle, negatif = çıkar)
          delta = qty;
          actualQty = Math.abs(qty);
        }
      }

      const newStock = Number(product.currentStock) + delta;

      // Alış hareketinde yeni alış fiyatı girildiyse ürün maliyetini de güncelle
      const updateData: any = { currentStock: newStock };
      if (data.type === StockMovementType.PURCHASE && data.unitCost !== undefined && Number(data.unitCost) > 0) {
        updateData.purchasePrice = Number(data.unitCost);
      }

      await tx.product.update({
        where: { id: data.productId },
        data: updateData,
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId: data.productId,
          type: data.type,
          quantity: actualQty,
          unitCost: data.unitCost !== undefined ? data.unitCost : product.purchasePrice,
          note: data.note || null,
          referenceType: data.referenceType || null,
          referenceId: data.referenceId || null,
          createdById: session.userId,
        },
      });

      // Eğer tedarikçiden alış yapıldıysa, tedarikçi cari bakiyesini ve hareketini kaydet
      const targetSupplierId =
        data.referenceType === 'SUPPLIER' && data.referenceId
          ? data.referenceId
          : product.supplierId;

      if (data.type === StockMovementType.PURCHASE && targetSupplierId) {
        const itemCost = data.unitCost !== undefined ? Number(data.unitCost) : Number(product.purchasePrice);
        const totalPurchaseCost = itemCost * actualQty;

        if (totalPurchaseCost > 0) {
          await tx.supplier.update({
            where: { id: targetSupplierId },
            data: { balance: { increment: totalPurchaseCost } },
          });

          await tx.supplierTransaction.create({
            data: {
              supplierId: targetSupplierId,
              type: TransactionType.CREDIT,
              amount: totalPurchaseCost,
              description: `${product.name} (${actualQty} ${product.unit}) depo girişi`,
              referenceType: 'STOCK_MOVEMENT',
              referenceId: movement.id,
            },
          });
        }
      }

      // Check if stock became critical
      if (newStock <= Number(product.minStock)) {
        await tx.notification.create({
          data: {
            type: NotificationType.WARNING,
            title: 'Kritik Stok Uyarısı',
            message: `${product.name} (${product.sku}) stoğu kritik seviyeye (${newStock} ${product.unit}) indi.`,
            link: `/inventory/${product.id}`,
          },
        });
      }

      return movement;
    });

    await logAudit({
      userId: session.userId,
      action: `STOCK_MOVEMENT_${data.type}`,
      entity: 'Product',
      entityId: data.productId,
      newValue: { type: data.type, quantity: qty },
    });

    revalidatePath('/inventory');
    revalidatePath(`/inventory/${data.productId}`);
    revalidatePath('/suppliers');
    return { success: true, data: sanitizeData(result) };
  } catch (error: any) {
    return { success: false, error: error.message || 'Stok hareketi kaydedilemedi.' };
  }
}

export async function deleteProduct(id: string) {
  const session = await requireAuth();

  const old = await prisma.product.findUnique({
    where: { id },
    include: {
      workOrderItems: {
        where: {
          workOrder: {
            status: {
              notIn: [WorkOrderStatus.COMPLETED, WorkOrderStatus.DELIVERED, WorkOrderStatus.CANCELLED],
            },
          },
        },
      },
    },
  });

  if (!old || old.deletedAt) return { success: false, error: 'Ürün bulunamadı.' };

  if (old.workOrderItems && old.workOrderItems.length > 0) {
    return {
      success: false,
      error: 'Bu ürün atölyede devam eden aktif iş emirlerinde kullanılmaktadır. Silinemez.',
    };
  }

  if (Number(old.currentStock) > 0) {
    return {
      success: false,
      error: `Bu üründen depoda ${old.currentStock} ${old.unit} mevcuttur. Stoğu bulunan ürünler silinemez. Önce stok çıkışı veya sayım düzeltmesi yapınız.`,
    };
  }

  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await logAudit({
    userId: session.userId,
    action: 'DELETE_PRODUCT',
    entity: 'Product',
    entityId: id,
    oldValue: old,
  });

  revalidatePath('/inventory');
  return { success: true };
}
