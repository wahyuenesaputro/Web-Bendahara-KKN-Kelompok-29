import { useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ImageIcon,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  FilterType,
  Transaction,
  TransactionPayload,
} from '../types/transaction';
import { formatDateId, formatRupiah } from '../utils/format';
import { NotaThumbnail } from './NotaThumbnail';
import { TransactionForm } from './TransactionForm';

interface TransactionsProps {
  transactions: Transaction[];
  isLoading: boolean;
  isBendahara: boolean;
  isSaving: boolean;
  onRefresh: () => void;
  onSaveTransaction: (payload: TransactionPayload, editId?: string) => Promise<boolean>;
  onRequestDelete: (transaction: Transaction) => void;
  onViewNota: (transaction: Transaction) => void;
}

const FILTER_OPTIONS: readonly FilterType[] = ['Semua', 'Pemasukan', 'Pengeluaran'];

export function Transactions({
  transactions,
  isLoading,
  isBendahara,
  isSaving,
  onRefresh,
  onSaveTransaction,
  onRequestDelete,
  onViewNota,
}: TransactionsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('Semua');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const formAnchorRef = useRef<HTMLDivElement>(null);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return transactions.filter((tx) => {
      if (filterType !== 'Semua' && tx.jenis !== filterType) {
        return false;
      }

      if (!query) return true;

      const formattedDate = formatDateId(tx.tanggal).toLowerCase();
      return (
        tx.keterangan.toLowerCase().includes(query) ||
        tx.kategori.toLowerCase().includes(query) ||
        tx.tanggal.toLowerCase().includes(query) ||
        formattedDate.includes(query) ||
        tx.metode.toLowerCase().includes(query)
      );
    });
  }, [transactions, searchQuery, filterType]);

  const handleEditClick = (tx: Transaction) => {
    setEditingTransaction(tx);
    formAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFormSubmit = async (
    payload: TransactionPayload,
    editId?: string,
  ): Promise<boolean> => {
    const success = await onSaveTransaction(payload, editId);
    if (success && editId) {
      setEditingTransaction(null);
    }
    return success;
  };

  const isFiltered = Boolean(searchQuery.trim()) || filterType !== 'Semua';

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Riwayat Transaksi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isBendahara
              ? 'Mode bendahara aktif. Anda dapat menambah, mengubah, dan menghapus data.'
              : 'Mode lihat saja. Masuk melalui Akses Bendahara untuk mengelola data.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 text-slate-500 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Add / Edit Form (Only visible in Bendahara mode) */}
      {isBendahara && (
        <div ref={formAnchorRef} className="scroll-mt-24">
          <TransactionForm
            editingTransaction={editingTransaction}
            isSubmitting={isSaving}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => setEditingTransaction(null)}
          />
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          {/* Search Input */}
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari keterangan, kategori, tanggal, metode..."
              aria-label="Cari transaksi"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filter Segmented Control */}
          <div
            role="group"
            aria-label="Filter jenis transaksi"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilterType(option)}
                className={`h-8 flex-1 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors sm:flex-none sm:text-sm ${
                  filterType === option
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Result Count Row */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500 sm:px-6">
          <span>
            Menampilkan {filteredTransactions.length} dari {transactions.length}{' '}
            transaksi
          </span>
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterType('Semua');
              }}
              className="font-medium text-teal-700 hover:text-teal-800"
            >
              Reset filter
            </button>
          )}
        </div>

        {/* Content Area */}
        {isLoading ? (
          <div className="divide-y divide-slate-100 px-4 sm:px-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="space-y-2">
                  <div className="h-4 w-52 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-36 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-800">
              {isFiltered
                ? 'Tidak ada transaksi yang cocok'
                : 'Belum ada data transaksi'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {isFiltered
                ? 'Coba ubah kata kunci pencarian atau filter jenis transaksi.'
                : 'Tambahkan transaksi pertama melalui mode Akses Bendahara.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-white text-xs font-medium text-slate-500">
                    <th className="py-3 pr-4 pl-6 whitespace-nowrap">Tanggal</th>
                    <th className="px-4 py-3">Keterangan</th>
                    <th className="px-4 py-3 text-center whitespace-nowrap">Nota</th>
                    <th className="px-4 py-3 whitespace-nowrap">Kategori</th>
                    <th className="px-4 py-3 whitespace-nowrap">Metode</th>
                    <th className="px-4 py-3 whitespace-nowrap">Jenis</th>
                    <th className="py-3 pr-6 pl-4 text-right whitespace-nowrap">
                      Nominal
                    </th>
                    {isBendahara && (
                      <th className="py-3 pr-6 pl-2 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((tx) => {
                    const isIncome = tx.jenis === 'Pemasukan';
                    return (
                      <tr
                        key={tx.id}
                        className={`transition-colors hover:bg-slate-50/80 ${
                          editingTransaction?.id === tx.id ? 'bg-teal-50/50' : ''
                        }`}
                      >
                        <td className="py-3.5 pr-4 pl-6 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                          {formatDateId(tx.tanggal)}
                        </td>
                        <td className="max-w-xs px-4 py-3.5 font-medium text-slate-900">
                          <span className="line-clamp-2">
                            {tx.keterangan || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap">
                          {tx.nota ? (
                            <div className="flex justify-center">
                              <NotaThumbnail
                                url={tx.nota}
                                alt={tx.keterangan || tx.kategori}
                                onClick={() => onViewNota(tx)}
                                sizeClass="h-10 w-10"
                              />
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {tx.kategori}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {tx.metode}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium ${
                              isIncome ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {tx.jenis}
                          </span>
                        </td>
                        <td
                          className={`py-3.5 pr-6 pl-4 text-right font-mono text-sm font-semibold whitespace-nowrap tabular-nums ${
                            isIncome ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatRupiah(tx.nominal)}
                        </td>
                        {isBendahara && (
                          <td className="py-3.5 pr-6 pl-2 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditClick(tx)}
                                aria-label={`Edit transaksi ${tx.keterangan}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-teal-700"
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRequestDelete(tx)}
                                aria-label={`Hapus transaksi ${tx.keterangan}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {filteredTransactions.map((tx) => {
                const isIncome = tx.jenis === 'Pemasukan';
                return (
                  <li
                    key={tx.id}
                    className={`p-4 ${
                      editingTransaction?.id === tx.id ? 'bg-teal-50/50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900">
                          {tx.keterangan || tx.kategori}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span>{formatDateId(tx.tanggal)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{tx.kategori}</span>
                          <span aria-hidden="true">·</span>
                          <span>{tx.metode}</span>
                        </p>
                      </div>
                      <p
                        className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                          isIncome ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(tx.nominal)}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isIncome ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {tx.jenis}
                        </span>

                        {tx.nota && (
                          <button
                            type="button"
                            onClick={() => onViewNota(tx)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100"
                          >
                            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Lihat Nota</span>
                          </button>
                        )}
                      </div>

                      {isBendahara && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditClick(tx)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(tx)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
