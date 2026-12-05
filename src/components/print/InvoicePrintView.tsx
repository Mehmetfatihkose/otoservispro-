'use client';

import React from 'react';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Printer } from 'lucide-react';

interface InvoicePrintViewProps {
  documentTitle?: string;
  documentNumber: string;
  date: Date | string;
  deliveryDate?: Date | string | null;
  companyInfo: {
    name: string;
    phone: string;
    email: string;
    address: string;
    taxOffice?: string;
    taxNumber?: string;
    iban?: string;
  };
  customer: {
    name: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    taxNumber?: string | null;
  };
  vehicle: {
    plate: string;
    vin?: string | null;
    brand: string;
    model: string;
    modelYear?: number | null;
    engine?: string | null;
    mileage?: number | null;
    fuelLevel?: string | null;
  };
  mechanicName?: string | null;
  customerComplaint?: string | null;
  diagnosis?: string | null;
  items: Array<{
    id: string;
    type?: string;
    description: string;
    quantity: number | any;
    unitPrice: number | any;
    discount?: number | any;
    taxRate: number | any;
    total: number | any;
  }>;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paidAmount: number;
  balance: number;
  notes?: string | null;
}

export function InvoicePrintView({
  documentTitle = 'SERVİS KABUL & İŞ EMRİ FORMU',
  documentNumber,
  date,
  deliveryDate,
  companyInfo,
  customer,
  vehicle,
  mechanicName,
  customerComplaint,
  diagnosis,
  items,
  subtotal,
  discount,
  tax,
  total,
  paidAmount,
  balance,
  notes,
}: InvoicePrintViewProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white">
      {/* Action Bar (Hidden on print) */}
      <div className="flex items-center justify-between p-4 bg-slate-900 text-white rounded-xl mb-6 no-print shadow-md">
        <div>
          <h3 className="font-bold text-sm">Yazdırma ve PDF Önizleme Modu</h3>
          <p className="text-xs text-slate-400">Bu belge tek sayfa A4 formatında standart çıktılara uygun olarak optimize edilmiştir.</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors shadow-xs cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Yazdır / PDF Olarak Kaydet</span>
        </button>
      </div>

      {/* Printable A4 Paper Container */}
      <div className="printable-area bg-white border border-slate-200 p-6 print:p-0 print:border-none print:shadow-none rounded-xl text-slate-900 text-[11px] leading-tight">
        {/* Header: Company & Invoice Info */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-3 mb-3 print:pb-2 print:mb-2">
          <div className="max-w-md">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg font-black tracking-tight text-slate-900">
                OtoServis<span className="text-blue-600">Pro</span>
              </span>
            </div>
            <h2 className="text-xs font-bold text-slate-800 leading-tight">{companyInfo.name}</h2>
            <p className="text-slate-600 text-[10px] mt-0.5 leading-snug">{companyInfo.address}</p>
            <p className="text-slate-600 text-[10px] mt-0.5 leading-snug">
              <span className="font-semibold">Tel:</span> {companyInfo.phone} | <span className="font-semibold">E-posta:</span> {companyInfo.email}
            </p>
            {companyInfo.taxNumber && (
              <p className="text-slate-600 text-[10px] mt-0.5 leading-snug">
                <span className="font-semibold">V.D:</span> {companyInfo.taxOffice || '-'} | <span className="font-semibold">V.No:</span> {companyInfo.taxNumber}
              </p>
            )}
            {companyInfo.iban && (
              <p className="text-slate-600 font-mono text-[10px] mt-0.5 leading-snug">
                <span className="font-semibold font-sans">IBAN:</span> {companyInfo.iban}
              </p>
            )}
          </div>

          <div className="text-right">
            <div className="bg-slate-900 text-white px-3 py-1 rounded text-xs font-bold tracking-wider uppercase mb-1 inline-block">
              {documentTitle}
            </div>
            <p className="text-sm font-black font-mono text-slate-900">#{documentNumber}</p>
            <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-semibold">Tarih:</span> {formatDate(date, 'dd.MM.yyyy HH:mm')}</p>
            {deliveryDate && (
              <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-semibold">Teslim Tarihi:</span> {formatDate(deliveryDate, 'dd.MM.yyyy')}</p>
            )}
            {mechanicName && (
              <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-semibold">Görevli Usta:</span> {mechanicName}</p>
            )}
          </div>
        </div>

        {/* Customer & Vehicle Info Boxes */}
        <div className="grid grid-cols-2 gap-3 mb-3 print:gap-2 print:mb-2">
          {/* Customer Box */}
          <div className="border border-slate-200 rounded-md p-2 bg-slate-50/50">
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-slate-500 mb-1 border-b border-slate-200 pb-0.5">
              Müşteri Bilgileri
            </h4>
            <p className="font-bold text-xs text-slate-900 leading-tight">{customer.name}</p>
            <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-medium">Telefon:</span> {customer.phone}</p>
            {customer.email && <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-medium">E-posta:</span> {customer.email}</p>}
            {customer.address && <p className="text-slate-600 text-[10px] mt-0.5 leading-snug"><span className="font-medium">Adres:</span> {customer.address}</p>}
            {customer.taxNumber && <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-medium">TC / Vergi No:</span> {customer.taxNumber}</p>}
          </div>

          {/* Vehicle Box */}
          <div className="border border-slate-200 rounded-md p-2 bg-slate-50/50">
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-slate-500 mb-1 border-b border-slate-200 pb-0.5">
              Araç Bilgileri
            </h4>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="bg-blue-600 text-white font-mono font-bold px-1.5 py-0.5 rounded text-xs tracking-wider">
                {vehicle.plate}
              </span>
              <span className="font-bold text-slate-900 text-xs">
                {vehicle.brand} {vehicle.model} {vehicle.modelYear ? `(${vehicle.modelYear})` : ''}
              </span>
            </div>
            {vehicle.engine && (
              <p className="text-slate-700 text-[10px] font-medium mt-0.5">
                <span className="text-slate-500">Motor:</span> {vehicle.engine}
              </p>
            )}
            {vehicle.vin && <p className="text-slate-600 font-mono text-[10px] mt-0.5"><span className="font-sans font-medium">VIN:</span> {vehicle.vin}</p>}
            {vehicle.mileage !== undefined && (
              <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-medium">Kilometre:</span> {vehicle.mileage?.toLocaleString('tr-TR')} KM</p>
            )}
            {vehicle.fuelLevel && (
              <p className="text-slate-600 text-[10px] mt-0.5"><span className="font-medium">Yakıt Durumu:</span> {vehicle.fuelLevel}</p>
            )}
          </div>
        </div>

        {/* Complaints & Diagnostics Section */}
        {(customerComplaint || diagnosis) && (
          <div className="border border-slate-200 rounded-md p-2 mb-3 print:mb-2 bg-slate-50/30 text-[10px] space-y-1">
            {customerComplaint && (
              <div>
                <span className="font-bold text-slate-700">Müşteri Şikayeti / Talep: </span>
                <span className="text-slate-600">{customerComplaint}</span>
              </div>
            )}
            {diagnosis && (
              <div>
                <span className="font-bold text-slate-700">Servis Teşhisi & Yapılan İşlemler: </span>
                <span className="text-slate-600">{diagnosis}</span>
              </div>
            )}
          </div>
        )}

        {/* Line Items Table */}
        <div className="border border-slate-200 rounded-md overflow-hidden mb-3 print:mb-2">
          <table className="w-full text-left border-collapse text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 text-[9px] uppercase tracking-wider">
                <th className="py-1.5 px-2 w-8 text-center">#</th>
                <th className="py-1.5 px-2">Hizmet / Yedek Parça Açıklaması</th>
                <th className="py-1.5 px-2 w-16 text-center">Tür</th>
                <th className="py-1.5 px-2 w-12 text-center">Miktar</th>
                <th className="py-1.5 px-2 w-20 text-right">Birim Fiyat</th>
                <th className="py-1.5 px-2 w-16 text-right">İskonto</th>
                <th className="py-1.5 px-2 w-12 text-center">KDV</th>
                <th className="py-1.5 px-2 w-24 text-right">Toplam</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-4 text-center text-slate-400">
                    Henüz işlem veya parça kalemi eklenmemiş.
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr key={item.id || index} className="hover:bg-slate-50/50">
                    <td className="py-1 px-2 text-center text-slate-400">{index + 1}</td>
                    <td className="py-1 px-2 font-medium text-slate-900">{item.description}</td>
                    <td className="py-1 px-2 text-center text-[9px] uppercase font-semibold text-slate-500">
                      {item.type === 'PRODUCT' ? 'Parça' : item.type === 'SERVICE' ? 'Hizmet' : 'İşçilik'}
                    </td>
                    <td className="py-1 px-2 text-center font-mono font-bold">{Number(item.quantity)}</td>
                    <td className="py-1 px-2 text-right font-mono">{formatCurrency(item.unitPrice)}</td>
                    <td className="py-1 px-2 text-right font-mono text-slate-500">
                      {item.discount ? formatCurrency(item.discount) : '-'}
                    </td>
                    <td className="py-1 px-2 text-center font-mono text-slate-500">%{Number(item.taxRate || 20)}</td>
                    <td className="py-1 px-2 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(item.total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Totals & Signatures Grid */}
        <div className="grid grid-cols-2 gap-3 items-start mb-3 print:mb-2">
          {/* Notes & Terms */}
          <div className="text-[9px] text-slate-500 leading-tight space-y-1 border border-slate-200 p-2 rounded-md bg-slate-50/30">
            <p className="font-bold text-slate-700 text-[10px]">Garanti ve Genel Koşullar:</p>
            <p>1. Değişen orijinal yedek parçalar 1 yıl veya 20.000 KM distribütör garantisi kapsamındadır.</p>
            <p>2. Yapılan işçilikler firmamız tarafından 6 ay süreyle garantilidir.</p>
            <p>3. Araç teslim alınırken kontrol edilmiş, eksiksiz ve çalışır durumda teslim alınmıştır.</p>
            {notes && <p className="mt-1 text-slate-700 font-semibold"><span className="font-bold">Özel Not:</span> {notes}</p>}
          </div>

          {/* Financial Summary */}
          <div className="border border-slate-200 rounded-md p-2.5 bg-slate-50 space-y-1 text-right text-[11px]">
            <div className="flex justify-between text-slate-600">
              <span>Ara Toplam:</span>
              <span className="font-mono font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Toplam İskonto:</span>
                <span className="font-mono font-semibold">-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>KDV Toplamı (%20):</span>
              <span className="font-mono font-semibold">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-300 pt-1">
              <span>Genel Toplam:</span>
              <span className="font-mono">{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 text-[10px] font-semibold pt-0.5">
              <span>Tahsil Edilen (Ödenen):</span>
              <span className="font-mono">{formatCurrency(paidAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-900 text-[10px] font-bold border-t border-dashed border-slate-300 pt-0.5">
              <span>Kalan Bakiye:</span>
              <span className="font-mono text-rose-600">{formatCurrency(balance)}</span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-2 border-t border-slate-300 text-center">
          <div>
            <p className="font-bold text-xs text-slate-800">Servis Yetkilisi / Teslim Eden</p>
            <p className="text-[10px] text-slate-500">Kaşe & İmza</p>
            <div className="h-10 mt-1 border-b border-dashed border-slate-300"></div>
          </div>
          <div>
            <p className="font-bold text-xs text-slate-800">Müşteri / Teslim Alan</p>
            <p className="text-[10px] text-slate-500">Adı Soyadı & İmza</p>
            <div className="h-10 mt-1 border-b border-dashed border-slate-300"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
