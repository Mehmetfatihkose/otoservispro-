'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Bell,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  ExternalLink,
  Menu,
} from 'lucide-react';
import { GlobalSearchModal } from './GlobalSearchModal';
import { markNotificationAsRead, markAllNotificationsAsRead } from '@/actions/notifications';
import { hasPermission } from '@/lib/rbac';

interface NotificationItem {
  id: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'CRITICAL';
  title: string;
  message: string;
  link?: string | null;
  readAt?: Date | string | null;
  createdAt: Date | string;
}

interface HeaderProps {
  userName?: string;
  userRole?: string;
  initialNotifications?: NotificationItem[];
  onToggleMobileSidebar?: () => void;
}

export function Header({
  userName,
  userRole,
  initialNotifications = [],
  onToggleMobileSidebar,
}: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const handleMarkRead = async (id: string) => {
    await markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
    );
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, readAt: new Date().toISOString() }))
    );
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'WARNING':
        return <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />;
      case 'CRITICAL':
        return <XCircle className="h-4 w-4 text-rose-500 shrink-0" />;
      case 'SUCCESS':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />;
      default:
        return <Info className="h-4 w-4 text-blue-500 shrink-0" />;
    }
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between shrink-0 no-print z-30">
        {/* Left: Mobile Hamburger & Logo (on mobile) or Global Search (on tablet/desktop) */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 sm:flex-initial">
          {/* Mobile Hamburger Toggle Button */}
          {onToggleMobileSidebar && (
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              aria-label="Menüyü Aç"
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {/* Mobile Mini Brand Badge */}
          <Link href="/" className="lg:hidden flex items-center gap-1.5 shrink-0 mr-1">
            <span className="text-base">🛠️</span>
            <span className="font-black text-sm tracking-tight text-slate-900">
              OtoServis<span className="text-blue-600">Pro</span>
            </span>
          </Link>

          {/* Desktop Search Box */}
          <div className="hidden sm:block w-72 md:w-96">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200 rounded-lg text-xs text-slate-500 transition-colors shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span className="truncate">Plaka, VIN, Müşteri, İş Emri veya Barkod...</span>
              </div>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-500 shadow-2xs">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>

        {/* Right: Search icon on mobile, Quick Action, Notifications, User */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Mobile Search Button (Compact icon button) */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Arama Yap"
            className="sm:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Quick Create Work Order Button */}
          {hasPermission(userRole, 'MANAGE_WORK_ORDERS') && (
            <Link
              href="/work-orders/new"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Yeni İş Emri Aç</span>
            </Link>
          )}

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg relative transition-colors"
              title="Bildirimler"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
              )}
            </button>

            {isNotifOpen && (
              <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto top-16 sm:top-auto sm:right-0 mt-2 sm:w-96 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">Bildirimler</span>
                    {unreadCount > 0 && (
                      <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {unreadCount} yeni
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-medium text-blue-600 hover:underline"
                    >
                      Tümünü okundu yap
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      Yeni bildirim bulunmuyor.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 text-xs transition-colors flex items-start gap-2.5 ${
                          !notif.readAt ? 'bg-blue-50/40' : 'hover:bg-slate-50'
                        }`}
                      >
                        {getNotifIcon(notif.type)}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900">{notif.title}</span>
                            {!notif.readAt && (
                              <button
                                onClick={() => handleMarkRead(notif.id)}
                                className="text-[10px] text-slate-400 hover:text-slate-700"
                              >
                                Okundu
                              </button>
                            )}
                          </div>
                          <p className="text-slate-600 mt-0.5">{notif.message}</p>
                          {notif.link && (
                            <Link
                              href={notif.link}
                              onClick={() => setIsNotifOpen(false)}
                              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                            >
                              İncele <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-6 w-px bg-slate-200" />

          {/* User Status Badge */}
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {userName ? userName[0].toUpperCase() : 'A'}
            </div>
            <div className="hidden md:block">
              <span className="block text-xs font-bold text-slate-900 leading-tight">
                {userName || 'Yönetici'}
              </span>
              <span className="block text-[10px] font-mono text-slate-400 leading-tight">
                {userRole || 'SUPER_ADMIN'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
