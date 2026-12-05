'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BackButtonProps {
  fallbackUrl: string;
  className?: string;
  iconClassName?: string;
  title?: string;
  children?: React.ReactNode;
}

export function BackButton({
  fallbackUrl,
  className,
  iconClassName = 'h-4 w-4',
  title = 'Geri Dön',
  children,
}: BackButtonProps) {
  const router = useRouter();

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      const hasHistoryState =
        window.history.state &&
        typeof window.history.state.idx === 'number' &&
        window.history.state.idx > 0;
      const hasInternalReferrer =
        typeof document !== 'undefined' &&
        Boolean(document.referrer) &&
        document.referrer.startsWith(window.location.origin);

      if (hasHistoryState || hasInternalReferrer) {
        router.back();
        return;
      }
    }
    router.push(fallbackUrl);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      title={title}
      aria-label={title}
      className={cn(
        'p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0',
        className
      )}
    >
      <ArrowLeft className={iconClassName} />
      {children}
    </button>
  );
}
