'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import {
  WorkOrderStatus,
  Priority,
  ItemType,
  StockMovementType,
  PaymentMethod,
  FinanceType,
  InvoiceStatus,
  FuelType,
  TransmissionType,
} from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { ApiResponse } from '@/types';
import { sanitizeData } from '@/lib/utils';

export async function getWorkOrders(filters?: {
  status?: string;
  priority?: string;
  search?: string;
  assignedEmployeeId?: string;
}) {
  const where: any = {};

  if (filters?.status && filters.status !== 'ALL') {
    where.status = filters.status as WorkOrderStatus;
  }

  if (filters?.priority && filters.priority !== 'ALL') {
    where.priority = filters.priority as Priority;
  }

  if (filters?.assignedEmployeeId && filters.assignedEmployeeId !== 'ALL') {
    where.assignedEmployeeId = filters.assignedEmployeeId;
  }

  if (filters?.search && filters.search.trim()) {
    const term = filters.search.trim();
    where.OR = [
      { orderNumber: { contains: term, mode: 'insensitive' } },
      { customer: { firstName: { contains: term, mode: 'insensitive' } } },
      { customer: { lastName: { contains: term, mode: 'insensitive' } } },
      { customer: { phone: { contains: term, mode: 'insensitive' } } },
      { vehicle: { plate: { contains: term, mode: 'insensitive' } } },
      { vehicle: { vin: { contains: term, mode: 'insensitive' } } },
      { vehicle: { brand: { contains: term, mode: 'insensitive' } } },
      { vehicle: { model: { contains: term, mode: 'insensitive' } } },
    ];
  }

  const workOrders = await prisma.workOrder.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: true,
      vehicle: true,
      assignedEmployee: true,
      items: {
        include: {
          product: true,
          service: true,
        },
      },
      payments: true,
    },
  });

  return sanitizeData(workOrders);
}

export async function getWorkOrderById(id: string) {
  const workOrder = await prisma.workOrder.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
    },
    include: {
      customer: true,
      vehicle: true,
      assignedEmployee: true,
      items: {
        include: {
          product: true,
          service: true,
        },
        orderBy: { id: 'asc' },
      },
      payments: {
        orderBy: { createdAt: 'desc' },
      },
      invoices: true,
    },
  });

  if (!workOrder) return null;
  return sanitizeData(workOrder);
}

// Generate unique order number (e.g. WO-202608-0001)
async function generateOrderNumber(): Promise<string> {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const prefix = `WO-${yearMonth}-`;

  const lastOrder = await prisma.workOrder.findFirst({
    where: {
      orderNumber: { startsWith: prefix },
    },
    orderBy: { orderNumber: 'desc' },
  });

  let nextSequence = 1;
  if (lastOrder && lastOrder.orderNumber) {
    const parts = lastOrder.orderNumber.split('-');
    if (parts.length === 3) {
      nextSequence = parseInt(parts[2], 10) + 1;
    }
  }

  return `${prefix}${String(nextSequence).padStart(4, '0')}`;
}

export async function createWorkOrder(data: {
  customerId?: string;
  vehicleId?: string;
  newCustomer?: {
    firstName: string;
    lastName: string;
    phone: string;
  };
  newVehicle?: {
    plate: string;
    brand: string;
    model: string;
    modelYear?: number | null;
    engine?: string | null;
    fuelType?: any;
    transmission?: any;
    mileage?: number;
    vin?: string | null;
  };
  assignedEmployeeId?: string;
  priority?: Priority;
  mileage?: number;
  fuelLevel?: string;
  customerComplaint: string;
  estimatedDeliveryDate?: string;
  notes?: string;
  items?: Array<{
    type: ItemType;
    productId?: string;
    serviceId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    taxRate?: number;
  }>;
  initialPayment?: {
    amount: number;
    paymentMethod: PaymentMethod;
    note?: string;
  };
}): Promise<ApiResponse<any>> {
  const session = await requireAuth();
  const userId = session.userId;

  if (!data.customerComplaint?.trim()) {
    return { success: false, error: 'Yapılacak işlem veya müşteri şikayeti bilgisi zorunludur.' };
  }

  try {
    const orderNumber = await generateOrderNumber();

    const result = await prisma.$transaction(async (tx) => {
      const validUserId = userId;

      let activeCustomerId = data.customerId;
      let activeVehicleId = data.vehicleId;

      // Inline Customer Creation/Lookup if needed
      if (!activeCustomerId && data.newCustomer) {
        const cleanPhone = data.newCustomer.phone.trim();
        let existingCust = await tx.customer.findFirst({
          where: { phone: cleanPhone, deletedAt: null },
        });

        if (!existingCust) {
          existingCust = await tx.customer.create({
            data: {
              firstName: data.newCustomer.firstName.trim() || 'Müşteri',
              lastName: data.newCustomer.lastName.trim() || '-',
              phone: cleanPhone,
            },
          });
        }
        activeCustomerId = existingCust.id;
      }

      // Inline Vehicle Creation/Lookup if needed
      if (!activeVehicleId && data.newVehicle && activeCustomerId) {
        const cleanPlate = data.newVehicle.plate.trim().toUpperCase().replace(/\s+/g, '');
        let existingVeh = await tx.vehicle.findUnique({
          where: { plate: cleanPlate },
        });

        if (!existingVeh) {
          existingVeh = await tx.vehicle.create({
            data: {
              customerId: activeCustomerId,
              plate: cleanPlate,
              brand: data.newVehicle.brand?.trim() || 'Genel',
              model: data.newVehicle.model?.trim() || 'Araç',
              modelYear: data.newVehicle.modelYear ? Number(data.newVehicle.modelYear) : null,
              engine: data.newVehicle.engine?.trim() || null,
              fuelType: data.newVehicle.fuelType || FuelType.DIESEL,
              transmission: data.newVehicle.transmission || TransmissionType.MANUAL,
              mileage: data.newVehicle.mileage || data.mileage || 0,
              vin: data.newVehicle.vin?.trim() || null,
            },
          });
        }
        activeVehicleId = existingVeh.id;
      }

      if (!activeCustomerId || !activeVehicleId) {
        throw new Error('Müşteri ve Araç seçimi veya plaka girişi zorunludur.');
      }

      // If vehicle has mileage passed, also update the vehicle mileage
      if (data.mileage) {
        await tx.vehicle.update({
          where: { id: activeVehicleId },
          data: { mileage: Number(data.mileage) },
        });
      }

      const workOrder = await tx.workOrder.create({
        data: {
          orderNumber,
          customerId: activeCustomerId,
          vehicleId: activeVehicleId,
          assignedEmployeeId: data.assignedEmployeeId || null,
          createdById: validUserId,
          status: WorkOrderStatus.WAITING,
          priority: data.priority || Priority.NORMAL,
          mileage: data.mileage ? Number(data.mileage) : 0,
          fuelLevel: data.fuelLevel || 'HALF',
          customerComplaint: data.customerComplaint.trim(),
          estimatedDeliveryDate: data.estimatedDeliveryDate
            ? new Date(data.estimatedDeliveryDate)
            : null,
          notes: data.notes?.trim() || null,
          subtotal: 0,
          discount: 0,
          tax: 0,
          total: 0,
          paidAmount: 0,
          balance: 0,
        },
      });

      // Process initial line items if provided
      if (data.items && data.items.length > 0) {
        for (const item of data.items) {
          const qty = Number(item.quantity) || 1;
          const unitP = Number(item.unitPrice) || 0;
          const disc = Number(item.discount) || 0;
          const taxR = item.taxRate !== undefined ? Number(item.taxRate) : 20;

          const lineBase = qty * unitP - disc;
          const lineTax = lineBase * (taxR / 100);
          const lineTotal = lineBase + lineTax;

          // If product, check and deduct stock
          if (item.type === ItemType.PRODUCT && item.productId) {
            const product = await tx.product.findUnique({
              where: { id: item.productId },
            });
            if (product && !product.deletedAt) {
              // Stok kontrolü
              if (Number(product.currentStock) < qty) {
                throw new Error(`Yetersiz stok: ${product.name} - Mevcut: ${product.currentStock} ${product.unit}, İstenen: ${qty}`);
              }

              const newStock = Number(product.currentStock) - qty;
              await tx.product.update({
                where: { id: item.productId },
                data: { currentStock: newStock },
              });

              await tx.stockMovement.create({
                data: {
                  productId: item.productId,
                  type: StockMovementType.SERVICE_USAGE,
                  quantity: qty,
                  unitCost: product.purchasePrice,
                  referenceType: 'WorkOrder',
                  referenceId: workOrder.id,
                  note: `İş emri: ${workOrder.orderNumber}`,
                  createdById: validUserId,
                },
              });

              // Kritik stok kontrolü
              if (newStock <= Number(product.minStock)) {
                await tx.notification.create({
                  data: {
                    type: 'WARNING',
                    title: 'Kritik Stok Uyarısı',
                    message: `${product.name} (${product.sku}) stoğu kritik seviyeye (${newStock} ${product.unit}) düştü.`,
                    link: `/inventory`,
                  },
                });
              }
            }
          }

          await tx.workOrderItem.create({
            data: {
              workOrderId: workOrder.id,
              type: item.type,
              productId: item.productId || null,
              serviceId: item.serviceId || null,
              description: item.description.trim(),
              quantity: qty,
              unitPrice: unitP,
              discount: disc,
              taxRate: taxR,
              total: lineTotal,
            },
          });
        }
      }

      // Process initial deposit / advance payment if provided
      if (data.initialPayment && Number(data.initialPayment.amount) > 0) {
        const payAmount = Number(data.initialPayment.amount);

        await tx.payment.create({
          data: {
            workOrderId: workOrder.id,
            customerId: activeCustomerId,
            amount: payAmount,
            paymentMethod: data.initialPayment.paymentMethod,
            receivedById: validUserId,
            note: data.initialPayment.note || 'İş emri açılış ön kapora / peşinat',
          },
        });

        await tx.financialTransaction.create({
          data: {
            type: FinanceType.INCOME,
            category: 'Servis Peşinatı / Kapora',
            amount: payAmount,
            paymentMethod: data.initialPayment.paymentMethod,
            referenceType: 'WorkOrder',
            referenceId: workOrder.id,
            description: `${workOrder.orderNumber} nolu iş emri için açılış peşinat tahsilatı`,
            createdById: validUserId,
          },
        });
      }

      await recalculateWorkOrderTotals(workOrder.id, tx);

      const completeOrder = await tx.workOrder.findUnique({
        where: { id: workOrder.id },
        include: { customer: true, vehicle: true },
      });

      return completeOrder;
    });

    if (!result) {
      return { success: false, error: 'İş emri oluşturulamadı.' };
    }

    try {
      await logAudit({
        userId,
        action: 'CREATE_WORK_ORDER',
        entity: 'WorkOrder',
        entityId: result.id,
        newValue: result,
      });
    } catch {}

    try {
      revalidatePath('/work-orders');
      revalidatePath('/dashboard');
      revalidatePath('/finance');
    } catch {}

    return { success: true, data: sanitizeData(result) };
  } catch (err: any) {
    return { success: false, error: err.message || 'İş emri oluşturulurken hata meydana geldi.' };
  }
}

// Recalculates all items and totals on server side
export async function recalculateWorkOrderTotals(workOrderId: string, tx?: any) {
  const db = tx || prisma;

  const items = await db.workOrderItem.findMany({
    where: { workOrderId },
  });

  let subtotal = 0;
  let totalDiscount = 0;
  let totalTax = 0;

  for (const item of items) {
    const qty = Number(item.quantity);
    const unitP = Number(item.unitPrice);
    const disc = Number(item.discount || 0);
    const taxR = Number(item.taxRate || 20);

    const baseLine = qty * unitP - disc;
    const taxLine = baseLine * (taxR / 100);
    const totalLine = baseLine + taxLine;

    subtotal += qty * unitP;
    totalDiscount += disc;
    totalTax += taxLine;

    await db.workOrderItem.update({
      where: { id: item.id },
      data: { total: totalLine },
    });
  }

  const grandTotal = subtotal - totalDiscount + totalTax;

  const payments = await db.payment.findMany({
    where: { workOrderId },
  });
  const paidAmount = payments.reduce((acc: number, p: any) => acc + Number(p.amount), 0);
  const balance = grandTotal - paidAmount;

  return db.workOrder.update({
    where: { id: workOrderId },
    data: {
      subtotal,
      discount: totalDiscount,
      tax: totalTax,
      total: grandTotal,
      paidAmount,
      balance,
    },
  });
}

export async function addWorkOrderItem(data: {
  workOrderId: string;
  type: ItemType;
  productId?: string;
  serviceId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  taxRate?: number;
}): Promise<ApiResponse<any>> {
  try {
    const session = await requireAuth();
    const userId = session.userId;

    const workOrder = await prisma.workOrder.findUnique({
      where: { id: data.workOrderId },
      select: { status: true },
    });
    if (!workOrder) return { success: false, error: 'İş emri bulunamadı.' };

    const blockedStatuses = ['DELIVERED', 'CANCELLED'];
    if (blockedStatuses.includes(workOrder.status)) {
      return { success: false, error: 'Teslim edilmiş veya iptal edilmiş iş emrine yeni kalem eklenemez.' };
    }

    const qty = Number(data.quantity) || 1;
    const unitP = Number(data.unitPrice) || 0;
    const disc = Number(data.discount) || 0;
    const taxR = data.taxRate !== undefined ? Number(data.taxRate) : 20;

    const lineBase = qty * unitP - disc;
    const lineTax = lineBase * (taxR / 100);
    const lineTotal = lineBase + lineTax;

    const result = await prisma.$transaction(async (tx) => {
      const validUserId = userId;

      // If it's a product, verify and deduct stock
      if (data.type === ItemType.PRODUCT && data.productId) {
        const product = await tx.product.findUnique({
          where: { id: data.productId },
        });
        if (!product || product.deletedAt) {
          throw new Error('Seçilen yedek parça bulunamadı.');
        }
        if (Number(product.currentStock) < qty) {
          throw new Error(`Yetersiz stok! Mevcut stok: ${product.currentStock} ${product.unit}`);
        }

        // Deduct stock
        await tx.product.update({
          where: { id: data.productId },
          data: { currentStock: Number(product.currentStock) - qty },
        });

        // Log stock movement
        // Get work order number for note
        const wo = await tx.workOrder.findUnique({ where: { id: data.workOrderId }, select: { orderNumber: true } });
        
        await tx.stockMovement.create({
          data: {
            productId: data.productId,
            type: StockMovementType.SERVICE_USAGE,
            quantity: qty,
            unitCost: product.purchasePrice,
            referenceType: 'WorkOrder',
            referenceId: data.workOrderId,
            note: `İş emri: ${wo?.orderNumber || data.workOrderId}`,
            createdById: validUserId,
          },
        });

        // Kritik stok kontrolü
        const newStock = Number(product.currentStock) - qty;
        if (newStock <= Number(product.minStock)) {
          await tx.notification.create({
            data: {
              type: 'WARNING',
              title: 'Kritik Stok Uyarısı',
              message: `${product.name} (${product.sku}) stoğu kritik seviyeye (${newStock} ${product.unit}) düştü.`,
              link: `/inventory`,
            },
          });
        }
      }

      const newItem = await tx.workOrderItem.create({
        data: {
          workOrderId: data.workOrderId,
          type: data.type,
          productId: data.productId || null,
          serviceId: data.serviceId || null,
          description: data.description.trim(),
          quantity: qty,
          unitPrice: unitP,
          discount: disc,
          taxRate: taxR,
          total: lineTotal,
        },
      });

      await recalculateWorkOrderTotals(data.workOrderId, tx);
      return newItem;
    });

    try {
      await logAudit({
        userId,
        action: 'ADD_WORK_ORDER_ITEM',
        entity: 'WorkOrder',
        entityId: data.workOrderId,
        newValue: { type: data.type, description: data.description, quantity: qty, total: lineTotal },
      });
    } catch {}

    try {
      revalidatePath(`/work-orders/${data.workOrderId}`);
      revalidatePath('/inventory');
      revalidatePath('/dashboard');
      revalidatePath('/customers');
    } catch {}
    return { success: true, data: sanitizeData(result) };
  } catch (err: any) {
    return { success: false, error: err.message || 'Kalem eklenirken hata oluştu.' };
  }
}

export async function removeWorkOrderItem(itemId: string) {
  const session = await requireAuth();
  const userId = session.userId;

  const item = await prisma.workOrderItem.findUnique({
    where: { id: itemId },
    include: { product: true, workOrder: true },
  });

  if (!item) return { success: false, error: 'Kalem bulunamadı.' };
  
  if (item.workOrder) {
    const blockedStatuses = ['DELIVERED', 'CANCELLED'];
    if (blockedStatuses.includes(item.workOrder.status)) {
      return { success: false, error: 'Teslim edilmiş veya iptal edilmiş iş emrinden kalem silinemez.' };
    }
  }

  await prisma.$transaction(async (tx) => {
    const validUserId = userId;

    // If it was a product, return stock back
    if (item.type === ItemType.PRODUCT && item.productId) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (product) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: Number(product.currentStock) + Number(item.quantity) },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: StockMovementType.RETURN,
            quantity: Number(item.quantity),
            unitCost: product.purchasePrice,
            referenceType: 'WorkOrder',
            referenceId: item.workOrderId,
            note: `İş emrinden çıkarılan parça iadesi (${item.workOrderId})`,
            createdById: validUserId,
          },
        });
      }
    }

    await tx.workOrderItem.delete({ where: { id: itemId } });
    await recalculateWorkOrderTotals(item.workOrderId, tx);
  });

  try {
    await logAudit({
      userId,
      action: 'REMOVE_WORK_ORDER_ITEM',
      entity: 'WorkOrder',
      entityId: item.workOrderId,
      oldValue: item,
    });
  } catch {}

  try {
    revalidatePath(`/work-orders/${item.workOrderId}`);
    revalidatePath('/inventory');
    revalidatePath('/dashboard');
    revalidatePath('/customers');
  } catch {}
  return { success: true };
}

export async function updateWorkOrderStatus(
  workOrderId: string,
  newStatus: WorkOrderStatus,
  additionalData?: {
    diagnosis?: string;
    notes?: string;
    deliveredBy?: string;
    deliveryNotes?: string;
  }
) {
  const session = await requireAuth();
  const userId = session.userId;
  const sessionName = session.name || 'Servis Danışmanı';

  const old = await prisma.workOrder.findUnique({
    where: { id: workOrderId },
    include: { items: true },
  });
  if (!old) return { success: false, error: 'İş emri bulunamadı.' };

  const ALLOWED_TRANSITIONS: Record<string, string[]> = {
    'WAITING': ['DIAGNOSING', 'IN_PROGRESS', 'CANCELLED'],
    'DIAGNOSING': ['WAITING', 'IN_PROGRESS', 'WAITING_PART', 'CANCELLED'],
    'IN_PROGRESS': ['WAITING_PART', 'COMPLETED', 'CANCELLED'],
    'WAITING_PART': ['IN_PROGRESS', 'CANCELLED'],
    'COMPLETED': ['IN_PROGRESS', 'DELIVERED'],
    'DELIVERED': [], // Teslim edildikten sonra geri alınamaz
    'CANCELLED': ['WAITING'], // İptalden sadece tekrar beklemede'ye
  };

  const allowedNextStatuses = ALLOWED_TRANSITIONS[old.status] || [];
  if (old.status !== newStatus && !allowedNextStatuses.includes(newStatus)) {
    return { success: false, error: `${old.status} durumundan ${newStatus} durumuna geçiş yapılamaz.` };
  }

  const updatePayload: any = {
    status: newStatus,
  };

  if (additionalData?.diagnosis !== undefined) {
    updatePayload.diagnosis = additionalData.diagnosis;
  }
  if (additionalData?.notes !== undefined) {
    updatePayload.notes = additionalData.notes;
  }

  if (newStatus === WorkOrderStatus.DELIVERED) {
    updatePayload.deliveredAt = new Date();
    updatePayload.deliveredBy = additionalData?.deliveredBy || sessionName;
    updatePayload.deliveryNotes = additionalData?.deliveryNotes || 'Müşteriye eksiksiz teslim edildi.';
  }

  const updated = await prisma.$transaction(async (tx) => {
    const validUserId = userId;

    // If changing to CANCELLED from an active status, return items to inventory
    if (newStatus === WorkOrderStatus.CANCELLED && old.status !== WorkOrderStatus.CANCELLED) {
      for (const item of old.items) {
        if (item.type === ItemType.PRODUCT && item.productId) {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (product) {
            await tx.product.update({
              where: { id: item.productId },
              data: { currentStock: Number(product.currentStock) + Number(item.quantity) },
            });

            await tx.stockMovement.create({
              data: {
                productId: item.productId,
                type: StockMovementType.RETURN,
                quantity: Number(item.quantity),
                unitCost: product.purchasePrice,
                referenceType: 'WorkOrder',
                referenceId: workOrderId,
                note: `İptal edilen iş emri parça iadesi (${old.orderNumber})`,
                createdById: validUserId,
              },
            });
          }
        }
      }
    }

    // If changing FROM CANCELLED back to active status, re-check and deduct inventory
    if (old.status === WorkOrderStatus.CANCELLED && newStatus !== WorkOrderStatus.CANCELLED) {
      for (const item of old.items) {
        if (item.type === ItemType.PRODUCT && item.productId) {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (product && !product.deletedAt) {
            if (Number(product.currentStock) < Number(item.quantity)) {
              throw new Error(`Yetersiz stok: ${product.name} (Mevcut: ${product.currentStock}, Gereken: ${item.quantity})`);
            }

            await tx.product.update({
              where: { id: item.productId },
              data: { currentStock: Number(product.currentStock) - Number(item.quantity) },
            });

            await tx.stockMovement.create({
              data: {
                productId: item.productId,
                type: StockMovementType.SERVICE_USAGE,
                quantity: Number(item.quantity),
                unitCost: product.purchasePrice,
                referenceType: 'WorkOrder',
                referenceId: workOrderId,
                note: `Yeniden aktif edilen iş emri kullanımı (${old.orderNumber})`,
                createdById: validUserId,
              },
            });
          }
        }
      }
    }

    return await tx.workOrder.update({
      where: { id: workOrderId },
      data: updatePayload,
    });
  });

  try {
    await logAudit({
      userId,
      action: `WORK_ORDER_STATUS_${newStatus}`,
      entity: 'WorkOrder',
      entityId: workOrderId,
      oldValue: { status: old.status },
      newValue: { status: newStatus },
    });
  } catch {}

  try {
    revalidatePath('/work-orders');
    revalidatePath(`/work-orders/${workOrderId}`);
    revalidatePath(`/vehicles/${old.vehicleId}`);
    revalidatePath(`/customers/${old.customerId}`);
    revalidatePath('/inventory');
    revalidatePath('/dashboard');
  } catch {}
  return { success: true, data: sanitizeData(updated) };
}

export async function updateWorkOrderGeneral(
  workOrderId: string,
  data: {
    assignedEmployeeId?: string;
    priority?: Priority;
    mileage?: number;
    fuelLevel?: string;
    customerComplaint?: string;
    diagnosis?: string;
    notes?: string;
    estimatedDeliveryDate?: string;
  }
) {
  const session = await requireAuth();
  const userId = session.userId;

  const old = await prisma.workOrder.findUnique({ where: { id: workOrderId } });
  if (!old) return { success: false, error: 'İş emri bulunamadı.' };

  const updated = await prisma.workOrder.update({
    where: { id: workOrderId },
    data: {
      assignedEmployeeId: data.assignedEmployeeId || null,
      priority: data.priority || old.priority,
      mileage: data.mileage !== undefined ? Number(data.mileage) : old.mileage,
      fuelLevel: data.fuelLevel || old.fuelLevel,
      customerComplaint: data.customerComplaint?.trim() || old.customerComplaint,
      diagnosis: data.diagnosis !== undefined ? data.diagnosis.trim() : old.diagnosis,
      notes: data.notes !== undefined ? data.notes.trim() : old.notes,
      estimatedDeliveryDate: data.estimatedDeliveryDate
        ? new Date(data.estimatedDeliveryDate)
        : old.estimatedDeliveryDate,
    },
  });

  try {
    await logAudit({
      userId,
      action: 'UPDATE_WORK_ORDER',
      entity: 'WorkOrder',
      entityId: workOrderId,
      oldValue: old,
      newValue: updated,
    });
  } catch {}

  try {
    revalidatePath(`/work-orders/${workOrderId}`);
  } catch {}
  return { success: true, data: sanitizeData(updated) };
}

export async function addWorkOrderPayment(data: {
  workOrderId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  note?: string;
}) {
  const session = await requireAuth();
  const userId = session.userId;

  const amount = Number(data.amount);
  if (isNaN(amount) || amount <= 0) {
    return { success: false, error: 'Geçerli bir ödeme tutarı giriniz.' };
  }

  const workOrder = await prisma.workOrder.findUnique({
    where: { id: data.workOrderId },
    include: { customer: true, vehicle: true, invoices: true },
  });

  if (!workOrder) return { success: false, error: 'İş emri bulunamadı.' };

  const payment = await prisma.$transaction(async (tx) => {
    const validUserId = userId;

    const relatedInvoice = workOrder.invoices && workOrder.invoices.length > 0 ? workOrder.invoices[0] : null;

    // 1. Create Payment record
    const pay = await tx.payment.create({
      data: {
        customerId: workOrder.customerId,
        workOrderId: workOrder.id,
        invoiceId: relatedInvoice ? relatedInvoice.id : null,
        amount,
        paymentMethod: data.paymentMethod,
        note: data.note || `İş Emri (${workOrder.orderNumber}) Tahsilatı`,
        receivedById: validUserId,
      },
    });

    // 2. Create Financial Transaction (INCOME)
    await tx.financialTransaction.create({
      data: {
        type: FinanceType.INCOME,
        category: 'Servis Geliri',
        amount,
        paymentMethod: data.paymentMethod,
        description: `İş Emri Tahsilatı: ${workOrder.orderNumber} - ${workOrder.vehicle.plate} (${workOrder.customer.firstName} ${workOrder.customer.lastName})`,
        referenceType: 'WorkOrder',
        referenceId: workOrder.id,
        createdById: validUserId,
      },
    });

    // 3. Recalculate totals
    await recalculateWorkOrderTotals(workOrder.id, tx);

    // 4. Update Invoice status & paidAmount if exists
    if (relatedInvoice) {
      const updatedWO = await tx.workOrder.findUnique({
        where: { id: workOrder.id },
        select: { paidAmount: true, total: true, balance: true },
      });
      const newPaid = Number(updatedWO?.paidAmount || (Number(relatedInvoice.paidAmount) + amount));
      const isFullyPaid = Number(updatedWO?.balance ?? 0) <= 0;

      await tx.invoice.update({
        where: { id: relatedInvoice.id },
        data: {
          paidAmount: newPaid,
          status: isFullyPaid ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID,
        },
      });
    }

    return pay;
  });

  try {
    await logAudit({
      userId,
      action: 'WORK_ORDER_PAYMENT',
      entity: 'WorkOrder',
      entityId: workOrder.id,
      newValue: { amount, method: data.paymentMethod },
    });
  } catch {}

  try {
    revalidatePath(`/work-orders/${workOrder.id}`);
    revalidatePath('/invoices');
    revalidatePath('/finance');
    revalidatePath('/dashboard');
    revalidatePath('/customers');
    revalidatePath(`/customers/${workOrder.customerId}`);
  } catch {}
  return { success: true, data: sanitizeData(payment) };
}
