import * as XLSX from 'xlsx';
import { formatDate } from './formatters';
import { FinanceType, PaymentMethod } from '@prisma/client';
import { startOfDay, startOfWeek, startOfMonth, startOfYear } from 'date-fns';

export interface MethodBreakdown {
  in: number;
  out: number;
  net: number;
  count: number;
}

export interface PeriodStats {
  label: string;
  income: number;
  expense: number;
  net: number;
  count: number;
  cash: MethodBreakdown;         // Nakit
  card: MethodBreakdown;         // Kredi Kartı & Banka Kartı (POS)
  bankTransfer: MethodBreakdown; // İBAN / Havale / EFT
  check: MethodBreakdown;        // Çek
  other: MethodBreakdown;        // Diğer
}

export interface FinanceAnalyticsResult {
  periods: {
    daily: PeriodStats;
    weekly: PeriodStats;
    monthly: PeriodStats;
    yearly: PeriodStats;
    allTime: PeriodStats;
  };
  categoryBreakdown: Array<{
    category: string;
    type: FinanceType;
    total: number;
    count: number;
  }>;
  allTransactions: any[];
}

const PAYMENT_LABELS: Record<string, string> = {
  CASH: 'Nakit (Kasa)',
  CREDIT_CARD: 'Kredi Kartı (POS)',
  DEBIT_CARD: 'Banka Kartı',
  BANK_TRANSFER: 'İBAN / Havale / EFT',
  CHECK: 'Çek',
  OTHER: 'Diğer',
};

function createEmptyMethodBreakdown(): MethodBreakdown {
  return { in: 0, out: 0, net: 0, count: 0 };
}

function createEmptyPeriodStats(label: string): PeriodStats {
  return {
    label,
    income: 0,
    expense: 0,
    net: 0,
    count: 0,
    cash: createEmptyMethodBreakdown(),
    card: createEmptyMethodBreakdown(),
    bankTransfer: createEmptyMethodBreakdown(),
    check: createEmptyMethodBreakdown(),
    other: createEmptyMethodBreakdown(),
  };
}

function addTxToPeriod(stats: PeriodStats, tx: any) {
  const amount = Number(tx.amount) || 0;
  const isIncome = tx.type === 'INCOME' || tx.type === FinanceType.INCOME;
  const method = tx.paymentMethod as string;

  stats.count += 1;
  if (isIncome) {
    stats.income += amount;
    stats.net += amount;
  } else {
    stats.expense += amount;
    stats.net -= amount;
  }

  // Determine method bucket
  let targetMethod: MethodBreakdown;
  if (method === 'CASH') {
    targetMethod = stats.cash;
  } else if (method === 'CREDIT_CARD' || method === 'DEBIT_CARD') {
    targetMethod = stats.card;
  } else if (method === 'BANK_TRANSFER') {
    targetMethod = stats.bankTransfer;
  } else if (method === 'CHECK') {
    targetMethod = stats.check;
  } else {
    targetMethod = stats.other;
  }

  targetMethod.count += 1;
  if (isIncome) {
    targetMethod.in += amount;
    targetMethod.net += amount;
  } else {
    targetMethod.out += amount;
    targetMethod.net -= amount;
  }
}

export function calculateFinanceAnalytics(transactions: any[]): FinanceAnalyticsResult {
  const now = new Date();
  const dayStart = startOfDay(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);
  const yearStart = startOfYear(now);

  const daily = createEmptyPeriodStats('Günlük (Bugün)');
  const weekly = createEmptyPeriodStats('Haftalık (Bu Hafta)');
  const monthly = createEmptyPeriodStats('Aylık (Bu Ay)');
  const yearly = createEmptyPeriodStats('Yıllık (Bu Yıl)');
  const allTime = createEmptyPeriodStats('Genel Toplam (Tüm Zamanlar)');

  const categoryMap = new Map<string, { category: string; type: FinanceType; total: number; count: number }>();

  transactions.forEach((tx) => {
    const txDate = new Date(tx.createdAt);
    const amount = Number(tx.amount) || 0;
    const isIncome = tx.type === 'INCOME' || tx.type === FinanceType.INCOME;

    // All time
    addTxToPeriod(allTime, tx);

    // Year
    if (txDate >= yearStart) {
      addTxToPeriod(yearly, tx);
    }
    // Month
    if (txDate >= monthStart) {
      addTxToPeriod(monthly, tx);
    }
    // Week
    if (txDate >= weekStart) {
      addTxToPeriod(weekly, tx);
    }
    // Day
    if (txDate >= dayStart) {
      addTxToPeriod(daily, tx);
    }

    // Category aggregation
    const catKey = `${tx.type}_${tx.category}`;
    if (!categoryMap.has(catKey)) {
      categoryMap.set(catKey, {
        category: tx.category,
        type: tx.type,
        total: 0,
        count: 0,
      });
    }
    const catObj = categoryMap.get(catKey)!;
    catObj.total += amount;
    catObj.count += 1;
  });

  const categoryBreakdown = Array.from(categoryMap.values()).sort((a, b) => b.total - a.total);

  return {
    periods: {
      daily,
      weekly,
      monthly,
      yearly,
      allTime,
    },
    categoryBreakdown,
    allTransactions: transactions,
  };
}

export function exportComprehensiveFinanceExcel(
  transactions: any[],
  options?: { reportTitle?: string; companyName?: string }
) {
  const analytics = calculateFinanceAnalytics(transactions);
  const { periods, categoryBreakdown } = analytics;
  const wb = XLSX.utils.book_new();

  const reportDateStr = new Date().toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // ==========================================
  // SHEET 1: 📊 Dönemsel Finans Özeti
  // ==========================================
  const summaryRows: any[][] = [
    [options?.companyName || 'OTO SERVİS PRO - DETAYLI FİNANSAL RAPOR'],
    ['Rapor Çıkarılma Tarihi:', reportDateStr],
    ['Toplam İşlem Adedi:', transactions.length],
    [],
    [
      'Dönem',
      'Toplam Gelir (₺)',
      'Toplam Gider (₺)',
      'Net Kâr / Kasa (₺)',
      'İBAN Giriş (₺)',
      'İBAN Çıkış (₺)',
      'İBAN Net (₺)',
      'POS / Kart Giriş (₺)',
      'POS / Kart Çıkış (₺)',
      'POS / Kart Net (₺)',
      'Nakit Giriş (₺)',
      'Nakit Çıkış (₺)',
      'Nakit Net (₺)',
      'Çek/Diğer Net (₺)',
    ],
  ];

  const periodList = [
    periods.daily,
    periods.weekly,
    periods.monthly,
    periods.yearly,
    periods.allTime,
  ];

  periodList.forEach((p) => {
    summaryRows.push([
      p.label,
      p.income,
      p.expense,
      p.net,
      p.bankTransfer.in,
      p.bankTransfer.out,
      p.bankTransfer.net,
      p.card.in,
      p.card.out,
      p.card.net,
      p.cash.in,
      p.cash.out,
      p.cash.net,
      p.check.net + p.other.net,
    ]);
  });

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [
    { wch: 26 }, // Dönem
    { wch: 16 }, // Toplam Gelir
    { wch: 16 }, // Toplam Gider
    { wch: 18 }, // Net Kasa
    { wch: 16 }, // İBAN Giriş
    { wch: 16 }, // İBAN Çıkış
    { wch: 16 }, // İBAN Net
    { wch: 18 }, // Kart Giriş
    { wch: 18 }, // Kart Çıkış
    { wch: 16 }, // Kart Net
    { wch: 16 }, // Nakit Giriş
    { wch: 16 }, // Nakit Çıkış
    { wch: 16 }, // Nakit Net
    { wch: 16 }, // Çek/Diğer Net
  ];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Dönemsel Finans Özeti');

  // ==========================================
  // SHEET 2: 💳 İBAN, Kart ve Nakit Analizi
  // ==========================================
  const methodAnalysisRows: any[][] = [
    ['ÖDEME KANALLARI BAZINDA DETAYLI GİRİŞ - ÇIKIŞ KONTROLÜ'],
    ['Rapor Tarihi:', reportDateStr],
    [],
    ['=== 1. İBAN / HAVALE / EFT HESAP HAREKETLERİ (BANKA) ==='],
    ['Dönem', 'İBAN Gelen / Tahsilat (+₺)', 'İBAN Giden / Masraf Ödemesi (-₺)', 'İBAN Net Durum (₺)', 'İşlem Adedi'],
  ];

  periodList.forEach((p) => {
    methodAnalysisRows.push([
      p.label,
      p.bankTransfer.in,
      p.bankTransfer.out,
      p.bankTransfer.net,
      p.bankTransfer.count,
    ]);
  });

  methodAnalysisRows.push([]);
  methodAnalysisRows.push(['=== 2. KREDİ KARTI & BANKA KARTI (POS CİHAZI) ===']);
  methodAnalysisRows.push(['Dönem', 'Kartla Tahsil Edilen (+₺)', 'Kartla Yapılan Harcama (-₺)', 'Kart Net Tutar (₺)', 'İşlem Adedi']);

  periodList.forEach((p) => {
    methodAnalysisRows.push([
      p.label,
      p.card.in,
      p.card.out,
      p.card.net,
      p.card.count,
    ]);
  });

  methodAnalysisRows.push([]);
  methodAnalysisRows.push(['=== 3. NAKİT KASA (ELDEN PARA AKIŞI) ===']);
  methodAnalysisRows.push(['Dönem', 'Nakit Kasa Girişi (+₺)', 'Nakit Kasa Çıkışı (-₺)', 'Nakit Net Kasa (₺)', 'İşlem Adedi']);

  periodList.forEach((p) => {
    methodAnalysisRows.push([
      p.label,
      p.cash.in,
      p.cash.out,
      p.cash.net,
      p.cash.count,
    ]);
  });

  methodAnalysisRows.push([]);
  methodAnalysisRows.push(['=== 4. ÇEK & DİĞER ÖDEME ŞEKİLLERİ ===']);
  methodAnalysisRows.push(['Dönem', 'Giriş Tutarı (+₺)', 'Çıkış Tutarı (-₺)', 'Net Tutar (₺)', 'İşlem Adedi']);

  periodList.forEach((p) => {
    const otherIn = p.check.in + p.other.in;
    const otherOut = p.check.out + p.other.out;
    methodAnalysisRows.push([
      p.label,
      otherIn,
      otherOut,
      otherIn - otherOut,
      p.check.count + p.other.count,
    ]);
  });

  const wsMethod = XLSX.utils.aoa_to_sheet(methodAnalysisRows);
  wsMethod['!cols'] = [{ wch: 28 }, { wch: 28 }, { wch: 32 }, { wch: 24 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsMethod, 'İBAN - Kart - Nakit Analizi');

  // ==========================================
  // SHEET 3: 🏷️ Kategori Bazlı Dağılım
  // ==========================================
  const totalCategoryIncome = categoryBreakdown
    .filter((c) => c.type === FinanceType.INCOME)
    .reduce((s, c) => s + c.total, 0);

  const totalCategoryExpense = categoryBreakdown
    .filter((c) => c.type === FinanceType.EXPENSE)
    .reduce((s, c) => s + c.total, 0);

  const catRows: any[][] = [
    ['KATEGORİ BAZLI GELİR VE GİDER DAĞILIMI'],
    ['Rapor Tarihi:', reportDateStr],
    [],
    ['Kategori Adı', 'İşlem Türü', 'İşlem Adedi', 'Toplam Tutar (₺)', 'Payı (%)'],
  ];

  categoryBreakdown.forEach((c) => {
    const isIncome = c.type === FinanceType.INCOME;
    const baseTotal = isIncome ? totalCategoryIncome : totalCategoryExpense;
    const percentage = baseTotal > 0 ? ((c.total / baseTotal) * 100).toFixed(1) + '%' : '0%';

    catRows.push([
      c.category,
      isIncome ? 'Gelir / Tahsilat' : 'Gider / Masraf',
      c.count,
      isIncome ? c.total : -c.total,
      percentage,
    ]);
  });

  catRows.push([]);
  catRows.push(['Toplam Gelir Kategorileri', 'Gelir', '', totalCategoryIncome, '100%']);
  catRows.push(['Toplam Gider Kategorileri', 'Gider', '', -totalCategoryExpense, '100%']);
  catRows.push(['NET GENEL BAKİYE', '', '', totalCategoryIncome - totalCategoryExpense, '']);

  const wsCat = XLSX.utils.aoa_to_sheet(catRows);
  wsCat['!cols'] = [{ wch: 32 }, { wch: 18 }, { wch: 14 }, { wch: 20 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsCat, 'Kategori Dağılımı');

  // ==========================================
  // SHEET 4: 📋 Detaylı Kasa Hareketleri
  // ==========================================
  const txHeaders = [
    'Tarih & Saat',
    'İşlem Türü',
    'Kategori',
    'Açıklama',
    'Ödeme Kanalı',
    'Gelir Tutarı (+₺)',
    'Gider Tutarı (-₺)',
    'Net Bakiye Etkisi (₺)',
    'Kaydeden',
  ];

  const txRows = transactions.map((tx) => {
    const isIncome = tx.type === 'INCOME' || tx.type === FinanceType.INCOME;
    const amt = Number(tx.amount) || 0;
    return [
      formatDate(tx.createdAt, 'dd.MM.yyyy HH:mm'),
      isIncome ? 'Gelir' : 'Gider',
      tx.category,
      tx.description || '',
      PAYMENT_LABELS[tx.paymentMethod] || tx.paymentMethod,
      isIncome ? amt : '',
      !isIncome ? amt : '',
      isIncome ? amt : -amt,
      tx.createdBy?.name || tx.createdBy?.email || 'Sistem / Danışman',
    ];
  });

  // Summary Row at end of transactions
  const totalIn = transactions
    .filter((t) => t.type === 'INCOME' || t.type === FinanceType.INCOME)
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const totalOut = transactions
    .filter((t) => t.type === 'EXPENSE' || t.type === FinanceType.EXPENSE)
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);

  txRows.push([]);
  txRows.push(['TOPLAM GENEL DÖKÜM', '', '', '', '', totalIn, totalOut, totalIn - totalOut, '']);

  const wsTx = XLSX.utils.aoa_to_sheet([
    ['TÜM KASA VE FİNANSAL HAREKETLER DÖKÜMÜ'],
    ['Rapor Tarihi:', reportDateStr],
    [],
    txHeaders,
    ...txRows,
  ]);
  wsTx['!cols'] = [
    { wch: 18 }, // Tarih
    { wch: 10 }, // Tür
    { wch: 22 }, // Kategori
    { wch: 35 }, // Açıklama
    { wch: 22 }, // Ödeme Kanalı
    { wch: 16 }, // Gelir
    { wch: 16 }, // Gider
    { wch: 18 }, // Net
    { wch: 20 }, // Kaydeden
  ];
  XLSX.utils.book_append_sheet(wb, wsTx, 'Detaylı Kasa Hareketleri');

  // Trigger Download
  const fileName = `finansal-rapor-${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);
}
