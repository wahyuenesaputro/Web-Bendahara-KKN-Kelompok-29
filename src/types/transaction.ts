export type TransactionType = 'Pemasukan' | 'Pengeluaran';

export type PaymentMethod = 'Transfer' | 'Cash';

export type TransactionCategory =
  | 'Iuran KKN'
  | 'Konsumsi'
  | 'PDD'
  | 'Perkab'
  | 'Acara'
  | 'Transport'
  | 'Lainnya';

export const TRANSACTION_CATEGORIES: readonly TransactionCategory[] = [
  'Iuran KKN',
  'Konsumsi',
  'PDD',
  'Perkab',
  'Acara',
  'Transport',
  'Lainnya',
] as const;

export interface Transaction {
  id: string;
  tanggal: string;
  jenis: TransactionType;
  kategori: string;
  keterangan: string;
  metode: PaymentMethod;
  pemasukan: number;
  pengeluaran: number;
  nominal: number;
  nota: string;
}

export interface TransactionPayload {
  tanggal: string;
  jenis: TransactionType;
  kategori: string;
  keterangan: string;
  metode: PaymentMethod;
  nominal: number;
  nota?: string;
  notaBase64?: string;
  notaName?: string;
}

export interface UpdateTransactionPayload extends TransactionPayload {
  id: string;
}

export type ActiveTab = 'dashboard' | 'transaksi';

export type FilterType = 'Semua' | TransactionType;

export interface BalanceSummary {
  totalPemasukan: number;
  totalPengeluaran: number;
  sisaSaldo: number;
  transferMasuk: number;
  transferKeluar: number;
  saldoTransfer: number;
  cashMasuk: number;
  cashKeluar: number;
  saldoCash: number;
  totalTransaksi: number;
}
