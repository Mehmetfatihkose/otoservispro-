import { UserRole } from '@prisma/client';

export type Permission =
  | 'VIEW_DASHBOARD'
  | 'MANAGE_CUSTOMERS'
  | 'MANAGE_VEHICLES'
  | 'MANAGE_WORK_ORDERS'
  | 'CHANGE_WORK_ORDER_STATUS'
  | 'MANAGE_INVENTORY'
  | 'VIEW_INVENTORY'
  | 'MANAGE_SERVICES'
  | 'MANAGE_SUPPLIERS'
  | 'MANAGE_EMPLOYEES'
  | 'MANAGE_FINANCE'
  | 'VIEW_FINANCE'
  | 'MANAGE_INVOICES'
  | 'VIEW_REPORTS'
  | 'VIEW_AUDIT_LOGS'
  | 'MANAGE_SETTINGS';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    'VIEW_DASHBOARD',
    'MANAGE_CUSTOMERS',
    'MANAGE_VEHICLES',
    'MANAGE_WORK_ORDERS',
    'CHANGE_WORK_ORDER_STATUS',
    'MANAGE_INVENTORY',
    'VIEW_INVENTORY',
    'MANAGE_SERVICES',
    'MANAGE_SUPPLIERS',
    'MANAGE_EMPLOYEES',
    'MANAGE_FINANCE',
    'VIEW_FINANCE',
    'MANAGE_INVOICES',
    'VIEW_REPORTS',
    'VIEW_AUDIT_LOGS',
    'MANAGE_SETTINGS',
  ],
  ADMIN: [
    'VIEW_DASHBOARD',
    'MANAGE_CUSTOMERS',
    'MANAGE_VEHICLES',
    'MANAGE_WORK_ORDERS',
    'CHANGE_WORK_ORDER_STATUS',
    'MANAGE_INVENTORY',
    'VIEW_INVENTORY',
    'MANAGE_SERVICES',
    'MANAGE_SUPPLIERS',
    'MANAGE_EMPLOYEES',
    'MANAGE_FINANCE',
    'VIEW_FINANCE',
    'MANAGE_INVOICES',
    'VIEW_REPORTS',
    'VIEW_AUDIT_LOGS',
  ],
  SERVICE_ADVISOR: [
    'VIEW_DASHBOARD',
    'MANAGE_CUSTOMERS',
    'MANAGE_VEHICLES',
    'MANAGE_WORK_ORDERS',
    'CHANGE_WORK_ORDER_STATUS',
    'VIEW_INVENTORY',
    'MANAGE_SERVICES',
    'MANAGE_INVOICES',
  ],
  MECHANIC: [
    'VIEW_DASHBOARD',
    'MANAGE_VEHICLES',
    'CHANGE_WORK_ORDER_STATUS',
    'VIEW_INVENTORY',
    'MANAGE_SERVICES',
  ],
  ACCOUNTANT: [
    'VIEW_DASHBOARD',
    'MANAGE_CUSTOMERS',
    'MANAGE_SUPPLIERS',
    'MANAGE_FINANCE',
    'VIEW_FINANCE',
    'MANAGE_INVOICES',
    'VIEW_REPORTS',
  ],
  VIEWER: [
    'VIEW_DASHBOARD',
    'VIEW_INVENTORY',
  ],
};

export function hasPermission(role: UserRole | string | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  const permissions = ROLE_PERMISSIONS[role as UserRole] || [];
  return permissions.includes(permission);
}

export function hasAnyPermission(role: UserRole | string | undefined | null, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function hasAllPermissions(role: UserRole | string | undefined | null, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

/**
 * Finansal Veri Görüntüleme İzni (Kasa, Ciro, Gelir/Gider, Kâr)
 * Sadece SUPER_ADMIN, ADMIN ve ACCOUNTANT görebilir.
 * Çalışanlar (MECHANIC, SERVICE_ADVISOR) kesinlikle GÖREMEZ.
 */
export function canViewFinance(role?: UserRole | string | null): boolean {
  if (!role) return false;
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'ACCOUNTANT';
}

/**
 * Finans Yönetimi (Para Giriş/Çıkış, Kasa Ekleme)
 */
export function canManageFinance(role?: UserRole | string | null): boolean {
  if (!role) return false;
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'ACCOUNTANT';
}

/**
 * Raporlar & Ciro Grafikleri
 */
export function canViewReports(role?: UserRole | string | null): boolean {
  if (!role) return false;
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'ACCOUNTANT';
}

/**
 * Personel & Maaş Yönetimi
 */
export function canManageEmployees(role?: UserRole | string | null): boolean {
  if (!role) return false;
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}

/**
 * Dükkan Ayarları & Sistem Günlükleri
 */
export function canManageSettings(role?: UserRole | string | null): boolean {
  if (!role) return false;
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}
