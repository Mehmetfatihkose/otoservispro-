'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/actions/auth';
import { Lock, Mail, Loader2, ShieldCheck, UserCheck, Wrench, Calculator } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    const res = await loginAction(formData);
    if (res.success) {
      router.push('/');
      router.refresh();
    } else {
      setError(res.error || 'Giriş başarısız oldu.');
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('email', demoEmail);
    formData.append('password', 'password123');

    const res = await loginAction(formData);
    if (res.success) {
      router.push('/');
      router.refresh();
    } else {
      setError(res.error || 'Giriş başarısız oldu.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background visual accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-900/20 via-slate-950/0 to-transparent blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-blue-600/30 ring-4 ring-blue-500/20">
            ⚙️
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl sm:text-3xl font-black tracking-tight text-white">
          OtoServis<span className="text-blue-500">Pro</span>
        </h2>
        <p className="mt-1 text-center text-xs sm:text-sm text-slate-400">
          Profesyonel Oto Servis & ERP Yönetim Portalı
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-slate-900 py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs font-semibold text-rose-400 animate-in fade-in">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                E-Posta Adresi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@otoservispro.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl text-sm text-white placeholder:text-slate-600 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl text-sm text-white placeholder:text-slate-600 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Giriş Yapılıyor...</span>
                </>
              ) : (
                <span>Giriş Yap</span>
              )}
            </button>
          </form>

          {/* Quick Demo Logins for Fast Evaluation */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center mb-3">
              Hızlı Demo Giriş Hesapları (Tek Tık)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@otoservispro.com')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors group"
              >
                <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-slate-200">Süper Admin</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">admin@oto...</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('danisman@otoservispro.com')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors group"
              >
                <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-slate-200">Servis Danışmanı</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">danisman@oto...</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('usta.ahmet@otoservispro.com')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors group"
              >
                <Wrench className="h-4 w-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-slate-200">Ahmet Usta</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">usta.ahmet@...</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('muhasebe@otoservispro.com')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors group"
              >
                <Calculator className="h-4 w-4 text-purple-400 shrink-0" />
                <div>
                  <div className="text-[11px] font-bold text-slate-200">Muhasebe</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">muhasebe@...</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          OtoServisPro SaaS / ERP &copy; {new Date().getFullYear()} — Tüm Hakları Saklıdır.
        </p>
      </div>
    </div>
  );
}
