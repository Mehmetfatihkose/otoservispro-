'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { canManageEmployees } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { SalaryStatus, FinanceType, PaymentMethod } from '@prisma/client';
import { revalidatePath } from 'next/cache';

import { sanitizeData } from '@/lib/utils';

export async function getAssignableEmployees() {
  await requireAuth();

  const employees = await prisma.employee.findMany({
    where: { deletedAt: null },
    orderBy: { firstName: 'asc' },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      position: true,
      phone: true,
      user: {
        select: { role: true },
      },
    },
  });

  return sanitizeData(employees);
}

export async function getEmployees(search?: string) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const where: any = {
    deletedAt: null,
  };

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { firstName: { contains: term, mode: 'insensitive' } },
      { lastName: { contains: term, mode: 'insensitive' } },
      { phone: { contains: term, mode: 'insensitive' } },
      { position: { contains: term, mode: 'insensitive' } },
    ];
  }

  const employees = await prisma.employee.findMany({
    where,
    orderBy: { firstName: 'asc' },
    include: {
      user: {
        select: { email: true, role: true },
      },
      assignedWorkOrders: {
        select: { id: true, status: true, total: true },
      },
      salaries: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
      advances: {
        where: { isRepaid: false },
      },
    },
  });

  return sanitizeData(employees);
}

export async function getEmployeeById(id: string) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const employee = await prisma.employee.findFirst({
    where: { id, deletedAt: null },
    include: {
      user: true,
      salaries: {
        orderBy: { createdAt: 'desc' },
      },
      bonuses: {
        orderBy: { createdAt: 'desc' },
      },
      advances: {
        orderBy: { createdAt: 'desc' },
      },
      assignedWorkOrders: {
        orderBy: { createdAt: 'desc' },
        include: {
          vehicle: true,
          customer: true,
        },
      },
    },
  });

  return sanitizeData(employee);
}

export async function createEmployee(data: {
  firstName: string;
  lastName: string;
  phone: string;
  position: string;
  baseSalary: number;
  commissionRate?: number;
  hireDate?: string;
  userId?: string;
}) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  if (!data.firstName || !data.lastName || !data.phone || !data.position) {
    return { success: false, error: 'Ad, soyad, telefon ve pozisyon zorunludur.' };
  }

  const employee = await prisma.employee.create({
    data: {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      phone: data.phone.trim(),
      position: data.position.trim(),
      baseSalary: Number(data.baseSalary) || 0,
      commissionRate: data.commissionRate ? Number(data.commissionRate) : 0,
      hireDate: data.hireDate ? new Date(data.hireDate) : new Date(),
      userId: data.userId || null,
    },
  });

  await logAudit({
    userId: session.userId,
    action: 'CREATE_EMPLOYEE',
    entity: 'Employee',
    entityId: employee.id,
    newValue: employee,
  });

  revalidatePath('/employees');
  return { success: true, data: sanitizeData(employee) };
}

export async function updateEmployee(
  id: string,
  data: {
    firstName: string;
    lastName: string;
    phone: string;
    position: string;
    baseSalary: number;
    commissionRate?: number;
    hireDate?: string;
    userId?: string;
    isActive?: boolean;
  }
) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const old = await prisma.employee.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Personel bulunamadı.' };

  const updated = await prisma.employee.update({
    where: { id },
    data: {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      phone: data.phone.trim(),
      position: data.position.trim(),
      baseSalary: Number(data.baseSalary),
      commissionRate: data.commissionRate !== undefined ? Number(data.commissionRate) : old.commissionRate,
      hireDate: data.hireDate ? new Date(data.hireDate) : old.hireDate,
      userId: data.userId !== undefined ? data.userId : old.userId,
      isActive: data.isActive !== undefined ? data.isActive : old.isActive,
    },
  });

  await logAudit({
    userId: session.userId,
    action: 'UPDATE_EMPLOYEE',
    entity: 'Employee',
    entityId: id,
    oldValue: old,
    newValue: updated,
  });

  revalidatePath('/employees');
  revalidatePath(`/employees/${id}`);
  return { success: true, data: sanitizeData(updated) };
}

export async function addEmployeeAdvance(data: {
  employeeId: string;
  amount: number;
  reason?: string;
}) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const amt = Number(data.amount);
  if (isNaN(amt) || amt <= 0) {
    return { success: false, error: 'Geçerli bir avans tutarı giriniz.' };
  }

  const employee = await prisma.employee.findUnique({ where: { id: data.employeeId } });
  if (!employee) return { success: false, error: 'Personel bulunamadı.' };

  const advance = await prisma.$transaction(async (tx) => {
    const adv = await tx.employeeAdvance.create({
      data: {
        employeeId: data.employeeId,
        amount: amt,
        reason: data.reason?.trim() || 'Personel Avansı',
      },
    });

    // Create financial transaction (EXPENSE)
    await tx.financialTransaction.create({
      data: {
        type: FinanceType.EXPENSE,
        category: 'Maaş ve Avans',
        amount: amt,
        paymentMethod: PaymentMethod.CASH,
        description: `Personel Avansı: ${employee.firstName} ${employee.lastName} (${data.reason || 'Avans Talebi'})`,
        referenceType: 'EmployeeAdvance',
        referenceId: adv.id,
        createdById: session.userId,
      },
    });

    return adv;
  });

  revalidatePath(`/employees/${data.employeeId}`);
  revalidatePath('/finance');
  return { success: true, data: sanitizeData(advance) };
}

export async function addEmployeeBonus(data: {
  employeeId: string;
  amount: number;
  reason: string;
}) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const amt = Number(data.amount);
  if (isNaN(amt) || amt <= 0) {
    return { success: false, error: 'Geçerli bir prim tutarı giriniz.' };
  }

  const bonus = await prisma.employeeBonus.create({
    data: {
      employeeId: data.employeeId,
      amount: amt,
      reason: data.reason.trim(),
    },
  });

  revalidatePath(`/employees/${data.employeeId}`);
  return { success: true, data: sanitizeData(bonus) };
}

export async function generatePayrollSalary(data: {
  employeeId: string;
  periodMonth: number;
  periodYear: number;
  overtime?: number;
  bonus?: number;
  commission?: number;
  advance?: number;
  deduction?: number;
}) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const employee = await prisma.employee.findUnique({ where: { id: data.employeeId } });
  if (!employee) return { success: false, error: 'Personel bulunamadı.' };

  const base = Number(employee.baseSalary);
  const ot = Number(data.overtime || 0);
  const bon = Number(data.bonus || 0);
  const com = Number(data.commission || 0);
  const adv = Number(data.advance || 0);
  const ded = Number(data.deduction || 0);

  // net amount = base + ot + bon + com - adv - ded
  const net = base + ot + bon + com - adv - ded;

  const salary = await prisma.employeeSalary.create({
    data: {
      employeeId: data.employeeId,
      periodMonth: data.periodMonth,
      periodYear: data.periodYear,
      baseSalary: base,
      overtime: ot,
      bonus: bon,
      commission: com,
      advance: adv,
      deduction: ded,
      netAmount: net,
      status: SalaryStatus.PENDING,
    },
  });

  revalidatePath(`/employees/${data.employeeId}`);
  return { success: true, data: sanitizeData(salary) };
}

export async function paySalary(salaryId: string, paymentMethod: PaymentMethod = PaymentMethod.BANK_TRANSFER) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const salary = await prisma.employeeSalary.findUnique({
    where: { id: salaryId },
    include: { employee: true },
  });

  if (!salary) return { success: false, error: 'Maaş kaydı bulunamadı.' };

  await prisma.$transaction(async (tx) => {
    await tx.employeeSalary.update({
      where: { id: salaryId },
      data: {
        status: SalaryStatus.PAID,
        paidAt: new Date(),
      },
    });

    // Mark outstanding advances as repaid if applicable
    const advanceDeduction = Number(salary.advance || 0);
    if (advanceDeduction > 0) {
      const pendingAdvances = await tx.employeeAdvance.findMany({
        where: { employeeId: salary.employeeId, isRepaid: false },
        orderBy: { createdAt: 'asc' },
      });

      let remainingToDeduct = advanceDeduction;
      for (const adv of pendingAdvances) {
        if (remainingToDeduct <= 0) break;
        
        const advAmount = Number(adv.amount);
        
        await tx.employeeAdvance.update({
          where: { id: adv.id },
          data: { isRepaid: true },
        });
        
        remainingToDeduct -= advAmount;
      }
    }

    // Record expense in finance
    await tx.financialTransaction.create({
      data: {
        type: FinanceType.EXPENSE,
        category: 'Maaş ve Personel Gideri',
        amount: salary.netAmount,
        paymentMethod,
        description: `Maaş Ödemesi: ${salary.employee.firstName} ${salary.employee.lastName} (${salary.periodMonth}/${salary.periodYear})`,
        referenceType: 'EmployeeSalary',
        referenceId: salary.id,
        createdById: session.userId,
      },
    });
  });

  revalidatePath(`/employees/${salary.employeeId}`);
  revalidatePath('/finance');
  return { success: true };
}

export async function deleteEmployee(id: string) {
  const session = await requireAuth();
  if (!canManageEmployees(session.role)) throw new Error('Yetkisiz erişim');

  const old = await prisma.employee.findUnique({ where: { id } });
  if (!old) return { success: false, error: 'Personel bulunamadı.' };

  await prisma.employee.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await logAudit({
    userId: session.userId,
    action: 'DELETE_EMPLOYEE',
    entity: 'Employee',
    entityId: id,
    oldValue: old,
  });

  revalidatePath('/employees');
  return { success: true };
}
