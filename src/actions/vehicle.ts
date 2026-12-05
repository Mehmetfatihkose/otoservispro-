'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { FuelType, TransmissionType, WorkOrderStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

import { sanitizeData } from '@/lib/utils';

export async function getVehicles(search?: string) {
  const where: any = {
    deletedAt: null,
  };

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { plate: { contains: term, mode: 'insensitive' } },
      { vin: { contains: term, mode: 'insensitive' } },
      { brand: { contains: term, mode: 'insensitive' } },
      { model: { contains: term, mode: 'insensitive' } },
      { customer: { firstName: { contains: term, mode: 'insensitive' } } },
      { customer: { lastName: { contains: term, mode: 'insensitive' } } },
    ];
  }

  const vehicles = await prisma.vehicle.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    include: {
      customer: {
        select: { id: true, firstName: true, lastName: true, phone: true },
      },
      workOrders: {
        select: { id: true, orderNumber: true, status: true, total: true, createdAt: true },
      },
    },
  });

  return sanitizeData(vehicles);
}

export async function getVehicleById(id: string) {
  const vehicle = await prisma.vehicle.findFirst({
    where: { id, deletedAt: null },
    include: {
      customer: true,
      photos: {
        orderBy: { createdAt: 'desc' },
      },
      workOrders: {
        orderBy: { createdAt: 'desc' },
        include: {
          assignedEmployee: true,
          items: {
            include: {
              product: true,
              service: true,
            },
          },
        },
      },
    },
  });

  if (!vehicle) return null;

  const totalSpent = vehicle.workOrders.reduce(
    (acc, wo) => acc + Number(wo.total || 0),
    0
  );

  const completedServicesCount = vehicle.workOrders.filter(
    (wo) => wo.status === 'COMPLETED' || wo.status === 'DELIVERED'
  ).length;

  return sanitizeData({
    ...vehicle,
    totalSpent,
    completedServicesCount,
  });
}

export async function createVehicle(data: {
  customerId: string;
  plate: string;
  vin?: string;
  brand: string;
  model: string;
  modelYear?: number;
  engine?: string;
  fuelType?: FuelType;
  transmission?: TransmissionType;
  color?: string;
  mileage?: number;
  notes?: string;
}) {
  const session = await requireAuth();

  if (!data.customerId || !data.plate || !data.brand || !data.model) {
    return { success: false, error: 'Müşteri, plaka, marka ve model zorunludur.' };
  }

  const cleanPlate = data.plate.trim().toUpperCase();

  const existingPlate = await prisma.vehicle.findFirst({
    where: { plate: cleanPlate, deletedAt: null },
  });
  if (existingPlate) {
    return { success: false, error: 'Bu plakaya sahip bir araç zaten kayıtlı.' };
  }

  const deletedVehicle = await prisma.vehicle.findFirst({
    where: { plate: cleanPlate, deletedAt: { not: null } },
  });

  if (deletedVehicle) {
    try {
      const restored = await prisma.vehicle.update({
        where: { id: deletedVehicle.id },
        data: {
          deletedAt: null,
          customerId: data.customerId,
          brand: data.brand || deletedVehicle.brand,
          model: data.model || deletedVehicle.model,
          modelYear: data.modelYear ? Number(data.modelYear) : deletedVehicle.modelYear,
          engine: data.engine?.trim() || deletedVehicle.engine,
          fuelType: data.fuelType || deletedVehicle.fuelType,
          transmission: data.transmission || deletedVehicle.transmission,
          color: data.color?.trim() || deletedVehicle.color,
          mileage: data.mileage !== undefined ? Number(data.mileage) : deletedVehicle.mileage,
          notes: data.notes?.trim() || deletedVehicle.notes,
        },
      });

      await logAudit({
        userId: session.userId,
        action: 'UPDATE_VEHICLE',
        entity: 'Vehicle',
        entityId: restored.id,
        newValue: restored,
        oldValue: deletedVehicle,
      });

      revalidatePath('/vehicles');
      revalidatePath(`/customers/${data.customerId}`);
      return { success: true, data: sanitizeData(restored) };
    } catch (error: any) {
      return { success: false, error: 'Araç geri getirilirken bir hata oluştu.' };
    }
  }

  if (data.vin && data.vin.trim()) {
    const cleanVin = data.vin.trim().toUpperCase();
    const existingVin = await prisma.vehicle.findFirst({
      where: { vin: cleanVin, deletedAt: null },
    });
    if (existingVin) {
      return { success: false, error: 'Bu VIN numarasına sahip bir araç zaten kayıtlı.' };
    }
  }

  try {
    const newVehicle = await prisma.vehicle.create({
      data: {
        customerId: data.customerId,
        plate: cleanPlate,
        vin: data.vin?.trim().toUpperCase() || null,
        brand: data.brand.trim(),
        model: data.model.trim(),
        modelYear: data.modelYear ? Number(data.modelYear) : null,
        engine: data.engine?.trim() || null,
        fuelType: data.fuelType || FuelType.DIESEL,
        transmission: data.transmission || TransmissionType.MANUAL,
        color: data.color?.trim() || null,
        mileage: data.mileage ? Number(data.mileage) : 0,
        notes: data.notes?.trim() || null,
      },
    });

    await logAudit({
      userId: session.userId,
      action: 'CREATE_VEHICLE',
      entity: 'Vehicle',
      entityId: newVehicle.id,
      newValue: newVehicle,
    });

    revalidatePath('/vehicles');
    revalidatePath(`/customers/${data.customerId}`);
    return { success: true, data: sanitizeData(newVehicle) };
  } catch (error: any) {
    return { success: false, error: 'Araç oluşturulurken bir hata oluştu.' };
  }
}

export async function updateVehicle(
  id: string,
  data: {
    plate: string;
    vin?: string;
    brand: string;
    model: string;
    modelYear?: number;
    engine?: string;
    fuelType?: FuelType;
    transmission?: TransmissionType;
    color?: string;
    mileage?: number;
    notes?: string;
    isActive?: boolean;
  }
) {
  const session = await requireAuth();

  const old = await prisma.vehicle.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Araç bulunamadı.' };

  const cleanPlate = data.plate.trim().toUpperCase();

  // check if another vehicle has the same plate
  const duplicatePlate = await prisma.vehicle.findFirst({
    where: { plate: cleanPlate, id: { not: id }, deletedAt: null },
  });
  if (duplicatePlate) {
    return { success: false, error: 'Bu plakaya sahip başka bir araç mevcut.' };
  }

  if (data.vin && data.vin.trim()) {
    const cleanVin = data.vin.trim().toUpperCase();
    const duplicateVin = await prisma.vehicle.findFirst({
      where: { vin: cleanVin, id: { not: id }, deletedAt: null },
    });
    if (duplicateVin) {
      return { success: false, error: 'Bu VIN numarasına sahip başka bir araç mevcut.' };
    }
  }

  try {
    const updated = await prisma.vehicle.update({
      where: { id },
      data: {
        plate: cleanPlate,
        vin: data.vin?.trim().toUpperCase() || null,
        brand: data.brand.trim(),
        model: data.model.trim(),
        modelYear: data.modelYear ? Number(data.modelYear) : null,
        engine: data.engine?.trim() || null,
        fuelType: data.fuelType || old.fuelType,
        transmission: data.transmission || old.transmission,
        color: data.color?.trim() || null,
        mileage: data.mileage !== undefined ? Number(data.mileage) : old.mileage,
        notes: data.notes?.trim() || null,
        isActive: data.isActive !== undefined ? data.isActive : old.isActive,
      },
    });

    await logAudit({
      userId: session.userId,
      action: 'UPDATE_VEHICLE',
      entity: 'Vehicle',
      entityId: id,
      oldValue: old,
      newValue: updated,
    });

    revalidatePath('/vehicles');
    revalidatePath(`/vehicles/${id}`);
    return { success: true, data: sanitizeData(updated) };
  } catch (error: any) {
    return { success: false, error: 'Araç güncellenirken bir hata oluştu.' };
  }
}

export async function deleteVehicle(id: string) {
  const session = await requireAuth();

  const old = await prisma.vehicle.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Araç bulunamadı.' };

  // Check active work orders
  const activeOrdersCount = await prisma.workOrder.count({
    where: {
      vehicleId: id,
      status: {
        notIn: [WorkOrderStatus.COMPLETED, WorkOrderStatus.DELIVERED, WorkOrderStatus.CANCELLED],
      },
    },
  });

  if (activeOrdersCount > 0) {
    return {
      success: false,
      error: `Bu aracın atölyede devam eden ${activeOrdersCount} adet aktif iş emri bulunmaktadır. Önce ilgili iş emirlerini tamamlayınız veya iptal ediniz.`,
    };
  }

  await prisma.vehicle.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await logAudit({
    userId: session.userId,
    action: 'DELETE_VEHICLE',
    entity: 'Vehicle',
    entityId: id,
    oldValue: old,
  });

  revalidatePath('/vehicles');
  revalidatePath(`/vehicles/${id}`);
  revalidatePath(`/customers/${old.customerId}`);
  revalidatePath('/dashboard');
  return { success: true };
}

export async function transferVehicle(vehicleId: string, newCustomerId: string) {
  const session = await requireAuth();

  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!vehicle || vehicle.deletedAt) return { success: false, error: 'Araç bulunamadı.' };

  const newCustomer = await prisma.customer.findUnique({ where: { id: newCustomerId } });
  if (!newCustomer || newCustomer.deletedAt) return { success: false, error: 'Yeni araç sahibi müşteri bulunamadı.' };

  if (vehicle.customerId === newCustomerId) {
    return { success: false, error: 'Araç zaten bu müşteriye kayıtlı.' };
  }

  const oldCustomerId = vehicle.customerId;

  const updated = await prisma.vehicle.update({
    where: { id: vehicleId },
    data: { customerId: newCustomerId },
  });

  await logAudit({
    userId: session.userId,
    action: 'TRANSFER_VEHICLE',
    entity: 'Vehicle',
    entityId: vehicleId,
    oldValue: { customerId: oldCustomerId },
    newValue: { customerId: newCustomerId },
  });

  revalidatePath('/vehicles');
  revalidatePath(`/vehicles/${vehicleId}`);
  revalidatePath(`/customers/${oldCustomerId}`);
  revalidatePath(`/customers/${newCustomerId}`);
  return { success: true, data: sanitizeData(updated) };
}
