import type {
  PaymentMethod,
  Transaction,
  TransactionPayload,
  TransactionType,
  UpdateTransactionPayload,
} from '../types/transaction';
import { normalizeDateForInput } from '../utils/format';

const DEFAULT_API_URL = 'URL_APPS_SCRIPT_KAMU';

export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || DEFAULT_API_URL;

export function isApiConfigured(): boolean {
  return Boolean(API_URL && API_URL !== DEFAULT_API_URL && /^https?:\/\//i.test(API_URL));
}

interface RawTransaction {
  id?: string | number;
  tanggal?: string;
  jenis?: string;
  kategori?: string;
  keterangan?: string;
  metode?: string;
  pemasukan?: number | string;
  pengeluaran?: number | string;
  nominal?: number | string;
}

interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? Math.abs(Math.round(value)) : 0;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return 0;
    // Handle plain numeric strings with decimal point like "12300000.00"
    if (/^-?\d+\.\d{1,2}$/.test(trimmed)) {
      const parsedFloat = Number.parseFloat(trimmed);
      return Number.isFinite(parsedFloat) ? Math.abs(Math.round(parsedFloat)) : 0;
    }
    const cleaned = trimmed.replace(/[^0-9-]/g, '');
    const parsed = Number.parseInt(cleaned, 10);
    return Number.isFinite(parsed) ? Math.abs(parsed) : 0;
  }
  return 0;
}

function normalizeTransaction(raw: RawTransaction, index: number): Transaction {
  const pemasukan = toNumber(raw.pemasukan);
  const pengeluaran = toNumber(raw.pengeluaran);
  const nominalRaw = toNumber(raw.nominal);

  const jenisLower = String(raw.jenis || '').trim().toLowerCase();
  let jenis: TransactionType = 'Pemasukan';
  if (jenisLower.includes('keluar') || jenisLower === 'expense' || (pengeluaran > 0 && pemasukan === 0)) {
    jenis = 'Pengeluaran';
  }

  const metodeLower = String(raw.metode || '').trim().toLowerCase();
  const metode: PaymentMethod =
    metodeLower.includes('cash') || metodeLower.includes('tunai') ? 'Cash' : 'Transfer';

  const nominal =
    nominalRaw > 0
      ? nominalRaw
      : jenis === 'Pemasukan'
        ? pemasukan
        : pengeluaran;

  return {
    id: String(raw.id ?? index + 1),
    tanggal: normalizeDateForInput(String(raw.tanggal || '')),
    jenis,
    kategori: String(raw.kategori || 'Lainnya').trim() || 'Lainnya',
    keterangan: String(raw.keterangan || '').trim(),
    metode,
    pemasukan: jenis === 'Pemasukan' ? nominal : 0,
    pengeluaran: jenis === 'Pengeluaran' ? nominal : 0,
    nominal,
  };
}

function assertConfigured(): void {
  if (!isApiConfigured()) {
    throw new Error(
      'URL Google Apps Script belum diatur. Silakan isi variabel environment VITE_API_URL dengan URL Web App Anda.',
    );
  }
}

async function postJson<T = unknown>(body: Record<string, unknown>): Promise<ApiResponse<T>> {
  assertConfigured();

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Gagal menghubungi server (${response.status}).`);
  }

  const text = await response.text();
  try {
    return JSON.parse(text) as ApiResponse<T>;
  } catch {
    throw new Error('Respons server tidak valid. Pastikan Web App Apps Script mengembalikan JSON.');
  }
}

export async function getTransactions(): Promise<Transaction[]> {
  assertConfigured();

  const response = await fetch(API_URL, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat data transaksi (${response.status}).`);
  }

  const text = await response.text();
  let json: ApiResponse<RawTransaction[]>;
  try {
    json = JSON.parse(text) as ApiResponse<RawTransaction[]>;
  } catch {
    throw new Error('Format data dari server tidak valid. Pastikan URL Apps Script benar.');
  }

  if (!json.success) {
    throw new Error(json.message || json.error || 'Gagal mengambil data dari Google Sheets.');
  }

  const rows = Array.isArray(json.data) ? json.data : [];
  return rows
    .filter((row) => {
      if (!row || typeof row !== 'object') return false;
      const hasId = Boolean(String(row.id ?? '').trim());
      const hasDate = Boolean(String(row.tanggal ?? '').trim());
      const hasDesc = Boolean(String(row.keterangan ?? '').trim());
      const hasAmount =
        toNumber(row.nominal) > 0 ||
        toNumber(row.pemasukan) > 0 ||
        toNumber(row.pengeluaran) > 0;
      return hasId || hasDate || hasDesc || hasAmount;
    })
    .map((row, index) => normalizeTransaction(row, index));
}

export async function verifyPin(pin: string): Promise<boolean> {
  const result = await postJson({
    action: 'verifyPin',
    pin,
  });
  return result.success === true;
}

export async function addTransaction(
  pin: string,
  payload: TransactionPayload,
): Promise<ApiResponse> {
  const result = await postJson({
    action: 'add',
    pin,
    payload,
  });

  if (!result.success) {
    throw new Error(result.message || result.error || 'Gagal menyimpan transaksi.');
  }

  return result;
}

export async function updateTransaction(
  pin: string,
  payload: UpdateTransactionPayload,
): Promise<ApiResponse> {
  const result = await postJson({
    action: 'update',
    pin,
    payload,
  });

  if (!result.success) {
    throw new Error(result.message || result.error || 'Gagal memperbarui transaksi.');
  }

  return result;
}

export async function deleteTransaction(
  pin: string,
  id: string,
): Promise<ApiResponse> {
  const result = await postJson({
    action: 'delete',
    pin,
    id,
  });

  if (!result.success) {
    throw new Error(result.message || result.error || 'Gagal menghapus transaksi.');
  }

  return result;
}
