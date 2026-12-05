import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OtoServisPro — Profesyonel Oto Servis Yönetim Sistemi',
  description: 'Oto servis, bakım ve onarım işletmeleri için uçtan uca modern SaaS/ERP platformu.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full">
      <body className="h-full antialiased bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
