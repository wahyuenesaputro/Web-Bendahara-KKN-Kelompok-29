import type { BalanceSummary, Transaction } from '../types/transaction';

const INDONESIAN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const isNegative = safe < 0;
  const abs = Math.abs(safe).toString();
  const formatted = abs.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return isNegative ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatNumberInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  const normalized = digits.replace(/^0+(?=\d)/, '');
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parseNumberInput(value: string): number {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 0;
  return Number.parseInt(digits, 10) || 0;
}

export function formatDateId(dateString: string): string {
  if (!dateString) return '-';
  const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = match[1];
    const monthIndex = Number.parseInt(match[2], 10) - 1;
    const day = Number.parseInt(match[3], 10);
    if (monthIndex >= 0 && monthIndex < 12) {
      return `${day} ${INDONESIAN_MONTHS[monthIndex]} ${year}`;
    }
  }
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  const day = parsed.getDate();
  const month = INDONESIAN_MONTHS[parsed.getMonth()];
  const year = parsed.getFullYear();
  return `${day} ${month} ${year}`;
}

export function normalizeDateForInput(dateString: string): string {
  if (!dateString) return getTodayInputDate();
  const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return getTodayInputDate();
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayInputDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateSummary(transactions: Transaction[]): BalanceSummary {
  let totalPemasukan = 0;
  let totalPengeluaran = 0;
  let transferMasuk = 0;
  let transferKeluar = 0;
  let cashMasuk = 0;
  let cashKeluar = 0;

  for (const tx of transactions) {
    const masuk = tx.jenis === 'Pemasukan' ? tx.nominal : 0;
    const keluar = tx.jenis === 'Pengeluaran' ? tx.nominal : 0;

    totalPemasukan += masuk;
    totalPengeluaran += keluar;

    if (tx.metode === 'Transfer') {
      transferMasuk += masuk;
      transferKeluar += keluar;
    } else {
      cashMasuk += masuk;
      cashKeluar += keluar;
    }
  }

  return {
    totalPemasukan,
    totalPengeluaran,
    sisaSaldo: totalPemasukan - totalPengeluaran,
    transferMasuk,
    transferKeluar,
    saldoTransfer: transferMasuk - transferKeluar,
    cashMasuk,
    cashKeluar,
    saldoCash: cashMasuk - cashKeluar,
    totalTransaksi: transactions.length,
  };
}

export function sortTransactionsNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    const aDate = a.tanggal ? normalizeDateForInput(a.tanggal) : '';
    const bDate = b.tanggal ? normalizeDateForInput(b.tanggal) : '';
    if (aDate && bDate) {
      const dateCompare = bDate.localeCompare(aDate);
      if (dateCompare !== 0) return dateCompare;
    } else if (aDate && !bDate) {
      return -1;
    } else if (!aDate && bDate) {
      return 1;
    }
    return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
  });
}
