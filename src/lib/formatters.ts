import { format, isValid } from 'date-fns';
import { tr } from 'date-fns/locale';

export function formatCurrency(
  amount: number | string | any,
  currency = '₺'
): string {
  if (amount === null || amount === undefined || amount === '') return `${currency}0,00`;
  const num = typeof amount === 'number' ? amount : Number(amount.toString ? amount.toString() : amount);
  if (isNaN(num)) return `${currency}0,00`;
  
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(num)
    .replace('TRY', currency)
    .trim();
}

export function formatNumber(value: number | string | any, decimals = 0): string {
  if (value === null || value === undefined || value === '') return '0';
  const num = typeof value === 'number' ? value : Number(value.toString ? value.toString() : value);
  if (isNaN(num)) return '0';

  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatDate(date: Date | string | number | null | undefined, pattern = 'dd.MM.yyyy'): string {
  if (!date) return '-';
  const d = new Date(date);
  if (!isValid(d)) return '-';
  return format(d, pattern, { locale: tr });
}

export function formatDateTime(date: Date | string | number | null | undefined): string {
  return formatDate(date, 'dd.MM.yyyy HH:mm');
}

export function formatPlate(plate: string): string {
  return plate.trim().toUpperCase();
}

export function formatPhone(phone: string): string {
  return phone.trim();
}

export function fuelTypeLabel(value: string | null | undefined): string {
  const map: Record<string, string> = {
    DIESEL: 'Dizel',
    GASOLINE: 'Benzin',
    LPG: 'LPG',
    HYBRID: 'Hibrit',
    ELECTRIC: 'Elektrik',
  };
  return map[value ?? ''] ?? value ?? '-';
}

export function transmissionLabel(value: string | null | undefined): string {
  const map: Record<string, string> = {
    MANUAL: 'Manuel',
    AUTOMATIC: 'Otomatik',
    SEMI_AUTOMATIC: 'Yarı Otomatik',
  };
  return map[value ?? ''] ?? value ?? '-';
}
