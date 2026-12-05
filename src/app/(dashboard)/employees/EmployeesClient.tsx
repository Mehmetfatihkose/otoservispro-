'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  Search,
  PlusCircle,
  Phone,
  Wallet,
  Wrench,
  Award,
  DollarSign,
  Loader2,
  AlertCircle,
  Calculator,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  createEmployee,
  updateEmployee,
  deleteEmployee,
  addEmployeeAdvance,
  addEmployeeBonus,
  generatePayrollSalary,
  paySalary,
} from '@/actions/employee';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { PaymentMethod } from '@/types';

interface EmployeesClientProps {
  initialEmployees: any[];
  initialSearch?: string;
}

export default function EmployeesClient({ initialEmployees, initialSearch = '' }: EmployeesClientProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);
  const [isBonusOpen, setIsBonusOpen] = useState(false);
  const [isPayrollOpen, setIsPayrollOpen] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<any>(null);

  // Edit & Delete Modals
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<any>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingEmp, setDeletingEmp] = useState<any>(null);

  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPosition, setEditPosition] = useState('');
  const [editBaseSalary, setEditBaseSalary] = useState<number | ''>('');
  const [editCommissionRate, setEditCommissionRate] = useState<number | ''>('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('Baş Mekanik Ustası');
  const [baseSalary, setBaseSalary] = useState<number | ''>(40000);
  const [commissionRate, setCommissionRate] = useState<number | ''>(5);

  const openEditModal = (emp: any) => {
    setEditingEmp(emp);
    setEditFirstName(emp.firstName || '');
    setEditLastName(emp.lastName || '');
    setEditPhone(emp.phone || '');
    setEditPosition(emp.position || '');
    setEditBaseSalary(Number(emp.baseSalary) || 0);
    setEditCommissionRate(Number(emp.commissionRate) || 0);
    setError(null);
    setIsEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmp) return;

    setLoading(true);
    setError(null);

    const res = await updateEmployee(editingEmp.id, {
      firstName: editFirstName,
      lastName: editLastName,
      phone: editPhone,
      position: editPosition,
      baseSalary: Number(editBaseSalary),
      commissionRate: editCommissionRate ? Number(editCommissionRate) : 0,
    });

    if (res.success) {
      setIsEditOpen(false);
      setEditingEmp(null);
      router.refresh();
    } else {
      setError(res.error || 'Personel güncellenemedi.');
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!deletingEmp) return;

    setLoading(true);
    setError(null);

    const res = await deleteEmployee(deletingEmp.id);
    if (res.success) {
      setIsDeleteOpen(false);
      setDeletingEmp(null);
      router.refresh();
    } else {
      setError(res.error || 'Personel silinemedi.');
    }
    setLoading(false);
  };

  // Advance Form State
  const [advAmount, setAdvAmount] = useState<number | ''>('');
  const [advReason, setAdvReason] = useState('');

  // Bonus Form State
  const [bonAmount, setBonAmount] = useState<number | ''>('');
  const [bonReason, setBonReason] = useState('');

  // Payroll Form State
  const [periodMonth, setPeriodMonth] = useState(new Date().getMonth() + 1);
  const [periodYear, setPeriodYear] = useState(new Date().getFullYear());
  const [overtime, setOvertime] = useState<number | ''>(0);
  const [bonus, setBonus] = useState<number | ''>(0);
  const [commission, setCommission] = useState<number | ''>(0);
  const [advance, setAdvance] = useState<number | ''>(0);
  const [deduction, setDeduction] = useState<number | ''>(0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/employees?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createEmployee({
      firstName,
      lastName,
      phone,
      position,
      baseSalary: Number(baseSalary),
      commissionRate: commissionRate ? Number(commissionRate) : 0,
    });

    if (res.success) {
      setIsCreateOpen(false);
      setFirstName('');
      setLastName('');
      setPhone('');
      router.refresh();
    } else {
      setError(res.error || 'Personel oluşturulamadı.');
    }
    setLoading(false);
  };

  const handleAdvance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    setLoading(true);
    setError(null);

    const res = await addEmployeeAdvance({
      employeeId: selectedEmp.id,
      amount: Number(advAmount),
      reason: advReason,
    });

    if (res.success) {
      setIsAdvanceOpen(false);
      setSelectedEmp(null);
      setAdvAmount('');
      setAdvReason('');
      router.refresh();
    } else {
      setError(res.error || 'Avans kaydedilemedi.');
    }
    setLoading(false);
  };

  const handleBonus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    setLoading(true);
    setError(null);

    const res = await addEmployeeBonus({
      employeeId: selectedEmp.id,
      amount: Number(bonAmount),
      reason: bonReason,
    });

    if (res.success) {
      setIsBonusOpen(false);
      setSelectedEmp(null);
      setBonAmount('');
      setBonReason('');
      router.refresh();
    } else {
      setError(res.error || 'Prim kaydedilemedi.');
    }
    setLoading(false);
  };

  const handlePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    setLoading(true);
    setError(null);

    const res = await generatePayrollSalary({
      employeeId: selectedEmp.id,
      periodMonth,
      periodYear,
      overtime: overtime ? Number(overtime) : 0,
      bonus: bonus ? Number(bonus) : 0,
      commission: commission ? Number(commission) : 0,
      advance: advance ? Number(advance) : 0,
      deduction: deduction ? Number(deduction) : 0,
    });

    if (res.success && res.data) {
      // Promptly disburse salary
      await paySalary(res.data.id, PaymentMethod.BANK_TRANSFER);
      setIsPayrollOpen(false);
      setSelectedEmp(null);
      router.refresh();
    } else {
      setError(res.error || 'Bordro oluşturulamadı.');
    }
    setLoading(false);
  };

  const openPayrollModal = (emp: any) => {
    setSelectedEmp(emp);
    const totalAdvance = emp.advances?.reduce((acc: number, a: any) => acc + Number(a.amount), 0) || 0;
    setAdvance(totalAdvance);
    setOvertime(0);
    setBonus(0);
    setCommission(0);
    setDeduction(0);
    setIsPayrollOpen(true);
  };

  const netCalculatedSalary = selectedEmp
    ? Number(selectedEmp.baseSalary) +
      Number(overtime || 0) +
      Number(bonus || 0) +
      Number(commission || 0) -
      Number(advance || 0) -
      Number(deduction || 0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <UserCheck className="h-6 w-6 text-blue-600" />
            Personel, Usta & Bordro Yönetimi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Atölye ustaları, teknisyenler, maaş bordro hesaplayıcı, prim ve avans takibi.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Yeni Personel Tanımla</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Personel adı, soyadı, telefon veya pozisyon ile arayın..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-lg text-xs outline-none transition-all"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
          >
            Filtrele
          </button>
        </form>
      </div>

      {/* Mobile Employees Cards */}
      <div className="md:hidden space-y-3">
        {initialEmployees.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            Kayıtlı personel bulunamadı.
          </div>
        ) : (
          initialEmployees.map((emp) => {
            const openAdvances = emp.advances?.reduce(
              (acc: number, a: any) => acc + Number(a.amount),
              0
            ) || 0;

            return (
              <div key={emp.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      {emp.firstName} {emp.lastName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                        {emp.position}
                      </span>
                      {emp.assignedWorkOrders?.length > 0 && (
                        <span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.5 rounded">
                          {emp.assignedWorkOrders.length} aktif iş
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Temel Maaş</span>
                    <span className="font-mono font-black text-slate-900 text-xs">
                      {formatCurrency(emp.baseSalary)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                  <a
                    href={`tel:${emp.phone}`}
                    className="flex items-center gap-1.5 text-blue-600 font-medium font-mono hover:underline truncate"
                  >
                    <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{emp.phone}</span>
                  </a>
                  {openAdvances > 0 && (
                    <div className="text-right">
                      <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                        Avans: {formatCurrency(openAdvances)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setSelectedEmp(emp);
                      setIsAdvanceOpen(true);
                    }}
                    className="flex-1 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-lg text-xs transition-colors text-center"
                  >
                    + Avans
                  </button>
                  <button
                    onClick={() => {
                      setSelectedEmp(emp);
                      setIsBonusOpen(true);
                    }}
                    className="flex-1 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold rounded-lg text-xs transition-colors text-center"
                  >
                    + Prim
                  </button>
                  <button
                    onClick={() => openPayrollModal(emp)}
                    className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1 shadow-2xs"
                  >
                    <Calculator className="h-3 w-3" />
                    <span>Bordro</span>
                  </button>
                  <button
                    onClick={() => openEditModal(emp)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 transition-colors"
                    title="Düzenle"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setDeletingEmp(emp);
                      setIsDeleteOpen(true);
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Employees Table (Desktop) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">Personel / Usta</th>
                <th className="py-3.5 px-4">Pozisyon / Görev</th>
                <th className="py-3.5 px-4">İletişim</th>
                <th className="py-3.5 px-4 text-center">Aktif İşler</th>
                <th className="py-3.5 px-4 text-right">Temel Maaş (₺)</th>
                <th className="py-3.5 px-4 text-right">Açık Avans (₺)</th>
                <th className="py-3.5 px-4 text-right">Hızlı İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Kayıtlı personel bulunamadı.
                  </td>
                </tr>
              ) : (
                initialEmployees.map((emp) => {
                  const openAdvances = emp.advances?.reduce(
                    (acc: number, a: any) => acc + Number(a.amount),
                    0
                  ) || 0;

                  return (
                    <tr key={emp.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block text-sm">
                          {emp.firstName} {emp.lastName}
                        </span>
                        {emp.user?.email && (
                          <span className="text-[10px] text-slate-400 font-mono">
                            {emp.user.email}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                          {emp.position}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono font-medium">
                        <a href={`tel:${emp.phone}`} className="flex items-center gap-1.5 text-blue-600 hover:underline">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>{emp.phone}</span>
                        </a>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-700">
                        {emp.assignedWorkOrders?.length || 0}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                        {formatCurrency(emp.baseSalary)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        <span className={openAdvances > 0 ? 'text-amber-600' : 'text-slate-400'}>
                          {formatCurrency(openAdvances)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedEmp(emp);
                              setIsAdvanceOpen(true);
                            }}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded text-[11px] transition-colors"
                            title="Avans Ekle"
                          >
                            + Avans
                          </button>
                          <button
                            onClick={() => {
                              setSelectedEmp(emp);
                              setIsBonusOpen(true);
                            }}
                            className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold rounded text-[11px] transition-colors"
                            title="Prim Ekle"
                          >
                            + Prim
                          </button>
                          <button
                            onClick={() => openPayrollModal(emp)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[11px] transition-colors inline-flex items-center gap-1 shadow-2xs"
                            title="Bordro ve Öde"
                          >
                            <Calculator className="h-3 w-3" />
                            <span>Bordro</span>
                          </button>
                          <button
                            onClick={() => openEditModal(emp)}
                            className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="Düzenle"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setDeletingEmp(emp);
                              setIsDeleteOpen(true);
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            title="Sil"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Employee Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Yeni Personel / Usta Kaydı"
        maxWidth="md"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Ad *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Örn: Ahmet"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Soyad *</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Örn: Demir"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Telefon *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0532 111 2233"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Pozisyon / Görev *</label>
              <input
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Örn: Baş Mekanik Ustası"
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Temel Maaş (₺) *</label>
              <input
                type="number"
                step="100"
                required
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Prim / Komisyon Oranı (%)</label>
              <input
                type="number"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Personeli Kaydet</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Advance Modal */}
      <Modal
        isOpen={isAdvanceOpen}
        onClose={() => setIsAdvanceOpen(false)}
        title="Personel Avans Kaydı"
        description={selectedEmp ? `${selectedEmp.firstName} ${selectedEmp.lastName}` : ''}
        maxWidth="md"
      >
        <form onSubmit={handleAdvance} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Avans Tutarı (₺) *</label>
            <input
              type="number"
              required
              value={advAmount}
              onChange={(e) => setAdvAmount(e.target.value ? Number(e.target.value) : '')}
              placeholder="5000"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono text-sm font-bold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Açıklama / Sebep</label>
            <input
              type="text"
              value={advReason}
              onChange={(e) => setAdvReason(e.target.value)}
              placeholder="Örn: Ay ortası nakit avans talebi"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAdvanceOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg"
            >
              Avansı Kaydet (Kasa Çıkışı)
            </button>
          </div>
        </form>
      </Modal>

      {/* Bonus Modal */}
      <Modal
        isOpen={isBonusOpen}
        onClose={() => setIsBonusOpen(false)}
        title="Personele Prim / Bonus Ekle"
        description={selectedEmp ? `${selectedEmp.firstName} ${selectedEmp.lastName}` : ''}
        maxWidth="md"
      >
        <form onSubmit={handleBonus} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Prim Tutarı (₺) *</label>
            <input
              type="number"
              required
              value={bonAmount}
              onChange={(e) => setBonAmount(e.target.value ? Number(e.target.value) : '')}
              placeholder="2500"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono text-sm font-bold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Prim Sebebi *</label>
            <input
              type="text"
              required
              value={bonReason}
              onChange={(e) => setBonReason(e.target.value)}
              placeholder="Örn: Ağır motor revizyonu başarı primi"
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsBonusOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg"
            >
              Primi Kaydet
            </button>
          </div>
        </form>
      </Modal>

      {/* Payroll Calculator & Payment Modal */}
      <Modal
        isOpen={isPayrollOpen}
        onClose={() => setIsPayrollOpen(false)}
        title="Maaş Bordro Hesaplayıcı & Ödeme"
        description={selectedEmp ? `${selectedEmp.firstName} ${selectedEmp.lastName} (${selectedEmp.position})` : ''}
        maxWidth="lg"
      >
        <form onSubmit={handlePayroll} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Dönem Ay</label>
              <select
                value={periodMonth}
                onChange={(e) => setPeriodMonth(Number(e.target.value))}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white outline-none"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}. Ay ({formatDate(new Date(2026, i, 1), 'MMMM')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Dönem Yıl</label>
              <input
                type="number"
                value={periodYear}
                onChange={(e) => setPeriodYear(Number(e.target.value))}
                className="w-full p-2 border border-slate-300 rounded-lg outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Temel Maaş (₺)</label>
              <div className="p-2.5 bg-slate-100 rounded-lg font-mono font-bold text-slate-800">
                {formatCurrency(selectedEmp?.baseSalary)}
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mesai Ücreti (₺)</label>
              <input
                type="number"
                value={overtime}
                onChange={(e) => setOvertime(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2 border border-slate-300 rounded-lg outline-none font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Prim / Bonus (₺)</label>
              <input
                type="number"
                value={bonus}
                onChange={(e) => setBonus(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2 border border-slate-300 rounded-lg outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">İşçilik Komisyonu (₺)</label>
              <input
                type="number"
                value={commission}
                onChange={(e) => setCommission(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2 border border-slate-300 rounded-lg outline-none font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-rose-700 mb-1">Avans Kesintisi (-) (₺)</label>
              <input
                type="number"
                value={advance}
                onChange={(e) => setAdvance(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2 border border-rose-300 rounded-lg outline-none font-mono text-rose-700"
              />
            </div>
            <div>
              <label className="block font-bold text-rose-700 mb-1">Diğer Kesintiler (-) (₺)</label>
              <input
                type="number"
                value={deduction}
                onChange={(e) => setDeduction(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2 border border-rose-300 rounded-lg outline-none font-mono text-rose-700"
              />
            </div>
          </div>

          {/* Formula summary */}
          <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block font-bold uppercase">Hesaplanan Net Ödenecek Maaş</span>
              <span className="text-xs text-slate-300">Temel + Mesai + Prim + Komisyon - Avans - Kesinti</span>
            </div>
            <span className="text-xl font-black font-mono text-emerald-400">
              {formatCurrency(netCalculatedSalary)}
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsPayrollOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Bordroyu Onayla & Maaşı Öde</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setEditingEmp(null);
        }}
        title="Personel Bilgilerini Düzenle"
        description={editingEmp ? `${editingEmp.firstName} ${editingEmp.lastName}` : ''}
        maxWidth="md"
      >
        <form onSubmit={handleUpdate} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Ad *</label>
              <input
                type="text"
                required
                value={editFirstName}
                onChange={(e) => setEditFirstName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Soyad *</label>
              <input
                type="text"
                required
                value={editLastName}
                onChange={(e) => setEditLastName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Telefon *</label>
              <input
                type="text"
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Pozisyon / Görev *</label>
              <input
                type="text"
                required
                value={editPosition}
                onChange={(e) => setEditPosition(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Temel Maaş (₺) *</label>
              <input
                type="number"
                step="100"
                required
                value={editBaseSalary}
                onChange={(e) => setEditBaseSalary(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Prim / Komisyon Oranı (%)</label>
              <input
                type="number"
                value={editCommissionRate}
                onChange={(e) => setEditCommissionRate(e.target.value ? Number(e.target.value) : '')}
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsEditOpen(false);
                setEditingEmp(null);
              }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Güncelle</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeletingEmp(null);
        }}
        title="Personeli Sil"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-slate-600">
            <strong className="text-slate-900">{deletingEmp ? `${deletingEmp.firstName} ${deletingEmp.lastName}` : ''}</strong> isimli personeli sistemden silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsDeleteOpen(false);
                setDeletingEmp(null);
              }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Evet, Sil</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

