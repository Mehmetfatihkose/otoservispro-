'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ClipboardList, Plus, Users, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { hasPermission } from '@/lib/rbac';

interface MobileBottomNavProps {
  userRole?: string;
  onOpenMobileMenu: () => void;
}

export function MobileBottomNav({ userRole, onOpenMobileMenu }: MobileBottomNavProps) {
  const pathname = usePathname();
  const canAcceptCars = hasPermission(userRole, 'MANAGE_WORK_ORDERS');

  const navItems = [
    {
      label: 'Özet',
      href: '/',
      icon: LayoutDashboard,
      isActive: pathname === '/',
    },
    {
      label: 'İş Emirleri',
      href: '/work-orders',
      icon: ClipboardList,
      isActive: pathname.startsWith('/work-orders') && pathname !== '/work-orders/new',
    },
    {
      label: 'Müşteriler',
      href: '/customers',
      icon: Users,
      isActive: pathname.startsWith('/customers'),
      show: hasPermission(userRole, 'MANAGE_CUSTOMERS'),
    },
  ];

  return (
    <nav
      aria-label="Mobil Alt Navigasyon"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] no-print"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {/* Item 1: Özet */}
        <Link
          href="/"
          className={cn(
            'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all',
            pathname === '/'
              ? 'text-blue-600 font-black'
              : 'text-slate-500 hover:text-slate-900 font-semibold'
          )}
        >
          <div className={cn('p-1 rounded-lg transition-colors', pathname === '/' && 'bg-blue-50')}>
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Özet</span>
        </Link>

        {/* Item 2: İş Emirleri */}
        <Link
          href="/work-orders"
          className={cn(
            'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all',
            pathname.startsWith('/work-orders') && pathname !== '/work-orders/new'
              ? 'text-blue-600 font-black'
              : 'text-slate-500 hover:text-slate-900 font-semibold'
          )}
        >
          <div
            className={cn(
              'p-1 rounded-lg transition-colors',
              pathname.startsWith('/work-orders') && pathname !== '/work-orders/new' && 'bg-blue-50'
            )}
          >
            <ClipboardList className="h-5 w-5" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">İşler</span>
        </Link>

        {/* Center: Prominent Action Button (+ Yeni Servis Aç) */}
        {canAcceptCars ? (
          <Link
            href="/work-orders/new"
            aria-label="Yeni Araç Kabul"
            className="flex flex-col items-center -mt-5 group"
          >
            <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/40 ring-4 ring-white transition-all group-active:scale-95 group-hover:scale-105">
              <Plus className="h-6 w-6 stroke-[3]" />
            </div>
            <span className="text-[10px] font-black text-slate-800 mt-1">Servis Aç</span>
          </Link>
        ) : null}

        {/* Item 4: Müşteriler */}
        {hasPermission(userRole, 'MANAGE_CUSTOMERS') && (
          <Link
            href="/customers"
            className={cn(
              'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all',
              pathname.startsWith('/customers')
                ? 'text-blue-600 font-black'
                : 'text-slate-500 hover:text-slate-900 font-semibold'
            )}
          >
            <div
              className={cn(
                'p-1 rounded-lg transition-colors',
                pathname.startsWith('/customers') && 'bg-blue-50'
              )}
            >
              <Users className="h-5 w-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">Müşteriler</span>
          </Link>
        )}

        {/* Item 5: Menü (Opens drawer) */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-slate-500 hover:text-slate-900 font-semibold transition-all"
        >
          <div className="p-1 rounded-lg hover:bg-slate-100 transition-colors">
            <Menu className="h-5 w-5" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Menü</span>
        </button>
      </div>
    </nav>
  );
}
