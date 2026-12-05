'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Car,
  Users,
  ClipboardList,
  Package,
  Barcode,
  Wrench,
  Truck,
  UserCheck,
  Wallet,
  FileText,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
  ChevronRight,
  PlusCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { logoutAction } from '@/actions/auth';
import {
  canViewFinance,
  canViewReports,
  canManageEmployees,
  canManageSettings,
  hasPermission,
} from '@/lib/rbac';

interface SidebarProps {
  userRole?: string;
  userName?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ userRole, userName, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const primaryGroup = [
    { name: 'Ana Sayfa (Özet)', href: '/', icon: LayoutDashboard },
    { name: 'Servisteki Araçlar', href: '/work-orders', icon: ClipboardList },
  ];

  const workshopGroup = [
    { name: 'Müşteriler', href: '/customers', icon: Users, show: hasPermission(userRole, 'MANAGE_CUSTOMERS') },
    { name: 'Araçlar', href: '/vehicles', icon: Car, show: true },
    { name: 'Yedek Parça & Stok', href: '/inventory', icon: Package, show: true },
    { name: 'Barkod Okuyucu', href: '/barcode', icon: Barcode, show: true },
    { name: 'Tedarikçiler', href: '/suppliers', icon: Truck, show: hasPermission(userRole, 'MANAGE_SUPPLIERS') },
    { name: 'Kasa & Gün Sonu', href: '/finance', icon: Wallet, show: canViewFinance(userRole) },
  ].filter((item) => item.show);

  const adminGroup = [
    { name: 'Hizmet Kataloğu', href: '/services', icon: Wrench, show: hasPermission(userRole, 'MANAGE_SERVICES') },
    { name: 'Raporlar & Analiz', href: '/reports', icon: BarChart3, show: canViewReports(userRole) },
    { name: 'Faturalar & Fişler', href: '/invoices', icon: FileText, show: hasPermission(userRole, 'MANAGE_INVOICES') || canViewFinance(userRole) },
    { name: 'Personel & Ustalar', href: '/employees', icon: UserCheck, show: canManageEmployees(userRole) },
    { name: 'İşlem Kayıtları', href: '/audit-logs', icon: ShieldCheck, show: canManageSettings(userRole) },
    { name: 'Dükkan Ayarları', href: '/settings', icon: Settings, show: canManageSettings(userRole) },
  ].filter((item) => item.show);

  const canAcceptCars = hasPermission(userRole, 'MANAGE_WORK_ORDERS');

  return (
    <aside
      className={cn(
        'w-72 sm:w-80 lg:w-64 bg-slate-950 text-slate-200 flex flex-col h-full lg:h-screen shrink-0 border-r border-slate-800 no-print select-none z-50 fixed inset-y-0 left-0 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0',
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
      )}
    >
      {/* Brand Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-600/30 shrink-0">
            🛠️
          </div>
          <div>
            <h1 className="font-black text-base tracking-tight text-white flex items-center gap-1">
              OtoServis<span className="text-blue-400">Pro</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">Dükkan Yönetim Sistemi</p>
          </div>
        </div>

        {/* Mobile Close Button */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Menüyü Kapat"
            className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Quick Action Button */}
      {canAcceptCars && (
        <div className="p-3">
          <Link
            href="/work-orders/new"
            onClick={onClose}
            className="w-full py-2.5 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black shadow-md shadow-blue-900/40 flex items-center justify-center gap-2 transition-all group"
          >
            <PlusCircle className="h-4 w-4 group-hover:rotate-90 transition-transform" />
            <span>+ Hızlı Araç Kabul (Servis Aç)</span>
          </Link>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-4 text-xs">
        {/* Group 1: Günlük İşlemler */}
        <div>
          <div className="px-3 pb-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
            GÜNLÜK SERVİS AKIŞI
          </div>
          <div className="space-y-0.5">
            {primaryGroup.map((item) => {
              const isActive =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center justify-between px-3 py-2 rounded-lg font-bold transition-all',
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm font-black'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className={cn('h-4 w-4', isActive ? 'text-white' : 'text-slate-400')} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-200" />}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Group 2: Dükkan & Müşteri */}
        <div>
          <div className="px-3 pb-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
            DÜKKAN & MÜŞTERİLER
          </div>
          <div className="space-y-0.5">
            {workshopGroup.map((item) => {
              const isActive = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center justify-between px-3 py-2 rounded-lg font-bold transition-all',
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm font-black'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className={cn('h-4 w-4', isActive ? 'text-white' : 'text-slate-400')} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-200" />}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Group 3: Rapor & Yönetim */}
        {adminGroup.length > 0 && (
          <div>
            <div className="px-3 pb-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
              {canViewFinance(userRole) ? 'RAPORLAR & YÖNETİM' : 'ATÖLYE TANIMLARI'}
            </div>
          <div className="space-y-0.5">
            {adminGroup.map((item) => {
              const isActive = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center justify-between px-3 py-2 rounded-lg font-bold transition-all',
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm font-black'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className={cn('h-4 w-4', isActive ? 'text-white' : 'text-slate-400')} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-200" />}
                </Link>
              );
            })}
          </div>
        </div>
        )}
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="h-8 w-8 rounded-lg bg-blue-900/50 text-blue-300 flex items-center justify-center font-black text-xs shrink-0 border border-blue-700/50">
            {userName ? userName.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="truncate">
            <p className="font-bold text-xs text-white truncate">{userName || 'Kullanıcı'}</p>
            <p className="text-[10px] text-emerald-400 font-medium capitalize">
              {userRole?.toLowerCase() || 'Yetkili'}
            </p>
          </div>
        </div>

        <button
          onClick={() => logoutAction()}
          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors"
          title="Çıkış Yap"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
