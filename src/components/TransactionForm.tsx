import { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Landmark,
  Loader2,
  PencilLine,
  Plus,
  X,
} from 'lucide-react';
import {
  TRANSACTION_CATEGORIES,
  type PaymentMethod,
  type Transaction,
  type TransactionPayload,
  type TransactionType,
} from '../types/transaction';
import {
  formatNumberInput,
  getTodayInputDate,
  normalizeDateForInput,
  parseNumberInput,
} from '../utils/format';

interface TransactionFormProps {
  editingTransaction: Transaction | null;
  isSubmitting: boolean;
  onSubmit: (payload: TransactionPayload, editId?: string) => Promise<boolean>;
  onCancelEdit: () => void;
}

export function TransactionForm({
  editingTransaction,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: TransactionFormProps) {
  const [jenis, setJenis] = useState<TransactionType>('Pemasukan');
  const [tanggal, setTanggal] = useState<string>(getTodayInputDate());
  const [metode, setMetode] = useState<PaymentMethod>('Transfer');
  const [nominalText, setNominalText] = useState<string>('');
  const [kategori, setKategori] = useState<string>('Iuran KKN');
  const [keterangan, setKeterangan] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (editingTransaction) {
      setJenis(editingTransaction.jenis);
      setTanggal(normalizeDateForInput(editingTransaction.tanggal));
      setMetode(editingTransaction.metode);
      setNominalText(formatNumberInput(String(editingTransaction.nominal)));
      setKategori(
        TRANSACTION_CATEGORIES.includes(
          editingTransaction.kategori as (typeof TRANSACTION_CATEGORIES)[number],
        )
          ? editingTransaction.kategori
          : 'Lainnya',
      );
      setKeterangan(editingTransaction.keterangan);
      setValidationError(null);
    } else {
      setJenis('Pemasukan');
      setTanggal(getTodayInputDate());
      setMetode('Transfer');
      setNominalText('');
      setKategori('Iuran KKN');
      setKeterangan('');
      setValidationError(null);
    }
  }, [editingTransaction]);

  const handleNominalChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNominalText(formatNumberInput(event.target.value));
    if (validationError) setValidationError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nominal = parseNumberInput(nominalText);

    if (!tanggal) {
      setValidationError('Tanggal transaksi wajib diisi.');
      return;
    }

    if (nominal <= 0) {
      setValidationError('Nominal harus lebih dari 0.');
      return;
    }

    if (!keterangan.trim()) {
      setValidationError('Keterangan transaksi wajib diisi.');
      return;
    }

    setValidationError(null);

    const success = await onSubmit(
      {
        tanggal,
        jenis,
        kategori,
        keterangan: keterangan.trim(),
        metode,
        nominal,
      },
      editingTransaction?.id,
    );

    if (success && !editingTransaction) {
      setNominalText('');
      setKeterangan('');
      setTanggal(getTodayInputDate());
    }
  };

  const isEditing = Boolean(editingTransaction);

  return (
    <section
      aria-labelledby="form-transaksi-title"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          {isEditing ? (
            <PencilLine className="h-5 w-5 text-teal-700" aria-hidden="true" />
          ) : (
            <Plus className="h-5 w-5 text-teal-700" aria-hidden="true" />
          )}
          <h2
            id="form-transaksi-title"
            className="text-base font-semibold text-slate-900"
          >
            {isEditing ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}
          </h2>
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            disabled={isSubmitting}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Batal Edit</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div className="grid gap-5 md:grid-cols-3">
          {/* Toggle Jenis */}
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Jenis Transaksi
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setJenis('Pemasukan')}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  jenis === 'Pemasukan'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                <span>Pemasukan</span>
              </button>
              <button
                type="button"
                onClick={() => setJenis('Pengeluaran')}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  jenis === 'Pengeluaran'
                    ? 'bg-white text-red-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span>Pengeluaran</span>
              </button>
            </div>
          </div>

          {/* Input Tanggal */}
          <div>
            <label
              htmlFor="tx-tanggal"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Tanggal
            </label>
            <input
              id="tx-tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
              disabled={isSubmitting}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50"
            />
          </div>

          {/* Toggle Metode Pembayaran */}
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Metode Pembayaran
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMetode('Transfer')}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  metode === 'Transfer'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Landmark className="h-4 w-4" aria-hidden="true" />
                <span>Transfer</span>
              </button>
              <button
                type="button"
                onClick={() => setMetode('Cash')}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  metode === 'Cash'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Banknote className="h-4 w-4" aria-hidden="true" />
                <span>Cash</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {/* Input Nominal (Auto-format titik ribuan, tanpa terbilang & tanpa tombol pintasan) */}
          <div>
            <label
              htmlFor="tx-nominal"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nominal
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm font-medium text-slate-500"
              >
                Rp
              </span>
              <input
                id="tx-nominal"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={nominalText}
                onChange={handleNominalChange}
                placeholder="0"
                required
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pr-3.5 pl-11 font-mono text-sm font-medium text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Dropdown Kategori */}
          <div>
            <label
              htmlFor="tx-kategori"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kategori
            </label>
            <select
              id="tx-kategori"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              disabled={isSubmitting}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50"
            >
              {TRANSACTION_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Input Keterangan */}
          <div>
            <label
              htmlFor="tx-keterangan"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Keterangan
            </label>
            <input
              id="tx-keterangan"
              type="text"
              value={keterangan}
              onChange={(e) => {
                setKeterangan(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Contoh: Iuran kas bulan Agustus"
              required
              disabled={isSubmitting}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-50"
            />
          </div>
        </div>

        {validationError && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {validationError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSubmitting}
              className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{isEditing ? 'Menyimpan...' : 'Menambahkan...'}</span>
              </>
            ) : (
              <span>{isEditing ? 'Perbarui Transaksi' : 'Simpan Transaksi'}</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
