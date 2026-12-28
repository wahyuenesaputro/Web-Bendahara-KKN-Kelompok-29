import type {
  PaymentMethod,
  Transaction,
  TransactionPayload,
  TransactionType,
  UpdateTransactionPayload,
} from '../types/transaction';
import { normalizeDateForInput } from '../utils/format';

const DEFAULT_API_URL = 'URL_APPS_SCRIPT_KAMU';

function sanitizeApiUrl(raw?: string): string {
  if (!raw) return DEFAULT_API_URL;
  const cleaned = raw.trim().replace(/^["']|["']$/g, '').trim();
  return cleaned || DEFAULT_API_URL;
}

export const API_URL: string = sanitizeApiUrl(import.meta.env.VITE_API_URL as string | undefined);

export function isApiConfigured(): boolean {
  return Boolean(API_URL && API_URL !== DEFAULT_API_URL && /^https?:\/\//i.test(API_URL));
}

type RawTransaction = Record<string, unknown>;

interface ApiResponse<T = unknown> {
  success?: boolean;
  data?: T;
  message?: string;
  error?: string;
}

function getField(row: RawTransaction, keys: string[]): unknown {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
      return row[key];
    }
  }
  const lowerEntries = Object.entries(row).map(([k, v]) => [k.trim().toLowerCase(), v] as const);
  for (const key of keys) {
    const target = key.trim().toLowerCase();
    const match = lowerEntries.find(([k]) => k === target);
    if (match && match[1] !== undefined && match[1] !== null && match[1] !== '') {
      return match[1];
    }
  }
  return '';
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? Math.abs(Math.round(value)) : 0;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return 0;
    // Handle plain numeric strings with dot decimal like "12300000.00"
    if (/^-?\d+\.\d{1,2}$/.test(trimmed)) {
      const parsedFloat = Number.parseFloat(trimmed);
      return Number.isFinite(parsedFloat) ? Math.abs(Math.round(parsedFloat)) : 0;
    }
    // Strip Indonesian decimal cents like ",00" before removing thousand separators
    const withoutCents = trimmed.replace(/,\d{1,2}$/, '');
    const cleaned = withoutCents.replace(/[^0-9-]/g, '');
    const parsed = Number.parseInt(cleaned, 10);
    return Number.isFinite(parsed) ? Math.abs(parsed) : 0;
  }
  return 0;
}

function normalizeTransaction(raw: RawTransaction, index: number): Transaction {
  const pemasukan = toNumber(
    getField(raw, ['pemasukan', 'Pemasukan', 'masuk', 'uang masuk', 'debit', 'debet', 'income']),
  );
  const pengeluaran = toNumber(
    getField(raw, [
      'pengeluaran',
      'Pengeluaran',
      'keluar',
      'uang keluar',
      'kredit',
      'credit',
      'expense',
    ]),
  );
  const nominalRaw = toNumber(
    getField(raw, ['nominal', 'Nominal', 'jumlah', 'total', 'harga', 'biaya', 'amount']),
  );

  const jenisStr = String(getField(raw, ['jenis', 'Jenis', 'tipe', 'type']) || '').trim();
  const jenisLower = jenisStr.toLowerCase();
  let jenis: TransactionType = 'Pemasukan';
  if (
    jenisLower.includes('keluar') ||
    jenisLower === 'expense' ||
    (pengeluaran > 0 && pemasukan === 0)
  ) {
    jenis = 'Pengeluaran';
  }

  const metodeStr = String(
    getField(raw, ['metode', 'Metode Pembayaran', 'Metode', 'payment_method']) || '',
  ).trim();
  const metodeLower = metodeStr.toLowerCase();
  const metode: PaymentMethod =
    metodeLower.includes('cash') || metodeLower.includes('tunai') ? 'Cash' : 'Transfer';

  const nominal =
    nominalRaw > 0
      ? nominalRaw
      : jenis === 'Pemasukan'
        ? pemasukan
        : pengeluaran;

  const idVal = getField(raw, ['id', 'ID']);
  const rawDateStr = String(getField(raw, ['tanggal', 'Tanggal', 'date']) || '').trim();
  const kategoriVal = getField(raw, ['kategori', 'Kategori', 'category']);
  const keteranganVal = getField(raw, ['keterangan', 'Keterangan', 'deskripsi', 'description']);
  const notaVal = String(
    getField(raw, ['nota', 'Nota', 'foto nota', 'Foto Nota', 'bukti', 'Bukti', 'receipt']) || '',
  ).trim();

  return {
    id: String(idVal || index + 1),
    tanggal: rawDateStr ? normalizeDateForInput(rawDateStr) : '',
    jenis,
    kategori: String(kategoriVal || 'Lainnya').trim() || 'Lainnya',
    keterangan: String(keteranganVal || '').trim(),
    metode,
    pemasukan: jenis === 'Pemasukan' ? nominal : 0,
    pengeluaran: jenis === 'Pengeluaran' ? nominal : 0,
    nominal,
    nota: notaVal,
  };
}

function assertConfigured(): void {
  if (!isApiConfigured()) {
    throw new Error(
      'URL Google Apps Script belum diatur di environment variable VITE_API_URL. Jika sudah diisi di Vercel, lakukan Redeploy.',
    );
  }
  if (/\/dev(\?|$)/i.test(API_URL)) {
    throw new Error(
      'URL Apps Script menggunakan akhiran /dev. Ganti dengan URL deployment produksi yang berakhiran /exec.',
    );
  }
}

function parseJsonResponse<T>(text: string): ApiResponse<T> {
  const trimmed = text.trim();
  if (trimmed.startsWith('<')) {
    throw new Error(
      'Apps Script mengembalikan halaman HTML, bukan JSON. Pastikan Deploy Web App menggunakan "Execute as: Me" dan "Who has access: Anyone".',
    );
  }
  try {
    return JSON.parse(trimmed) as ApiResponse<T>;
  } catch {
    throw new Error('Respons server tidak valid. Pastikan URL Apps Script benar dan mengembalikan JSON.');
  }
}

async function postJson<T = unknown>(body: Record<string, unknown>): Promise<ApiResponse<T>> {
  assertConfigured();

  const response = await fetch(API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Gagal menghubungi server (${response.status}).`);
  }

  const text = await response.text();
  return parseJsonResponse<T>(text);
}

export async function getTransactions(): Promise<Transaction[]> {
  assertConfigured();

  const separator = API_URL.includes('?') ? '&' : '?';
  const requestUrl = `${API_URL}${separator}_ts=${Date.now()}`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    redirect: 'follow',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat data transaksi (${response.status}).`);
  }

  const text = await response.text();
  const parsed = parseJsonResponse<RawTransaction[]>(text);

  let rows: RawTransaction[] = [];
  if (Array.isArray(parsed)) {
    rows = parsed as RawTransaction[];
  } else {
    if (parsed.success === false) {
      throw new Error(parsed.message || parsed.error || 'Gagal mengambil data dari Google Sheets.');
    }
    rows = Array.isArray(parsed.data) ? parsed.data : [];
  }

  return rows
    .filter((row) => {
      if (!row || typeof row !== 'object') return false;
      const hasId = Boolean(String(getField(row, ['id', 'ID'])).trim());
      const hasDate = Boolean(String(getField(row, ['tanggal', 'Tanggal', 'date'])).trim());
      const hasDesc = Boolean(
        String(getField(row, ['keterangan', 'Keterangan', 'deskripsi', 'description'])).trim(),
      );
      const hasAmount =
        toNumber(getField(row, ['nominal', 'Nominal', 'jumlah', 'total', 'harga', 'biaya', 'amount'])) > 0 ||
        toNumber(getField(row, ['pemasukan', 'Pemasukan', 'masuk', 'uang masuk', 'debit', 'debet', 'income'])) > 0 ||
        toNumber(
          getField(row, ['pengeluaran', 'Pengeluaran', 'keluar', 'uang keluar', 'kredit', 'credit', 'expense']),
        ) > 0;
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
