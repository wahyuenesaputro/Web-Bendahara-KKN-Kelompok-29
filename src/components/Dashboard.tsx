import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  ImageIcon,
  Landmark,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import type { BalanceSummary, Transaction } from '../types/transaction';
import { formatDateId, formatRupiah } from '../utils/format';

interface DashboardProps {
  summary: BalanceSummary;
  recentTransactions: Transaction[];
  isLoading: boolean;
  onRefresh: () => void;
  onViewAll: () => void;
  onViewNota: (transaction: Transaction) => void;
}

export function Dashboard({
  summary,
  recentTransactions,
  isLoading,
  onRefresh,
  onViewAll,
  onViewNota,
}: DashboardProps) {
  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Ringkasan Kas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Laporan arus kas dan saldo terkini KKN Kelompok 29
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

      {/* Primary KPI Cards */}
      <section aria-label="Saldo dan total arus kas" className="grid gap-4 md:grid-cols-3">
        {/* Sisa Saldo Kas (Primary Anchor) */}
        <div className="rounded-xl border border-teal-800 bg-teal-700 p-6 text-white">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-teal-100">Sisa Saldo Kas</p>
            <Wallet className="h-5 w-5 text-teal-200" aria-hidden="true" />
          </div>
          {isLoading ? (
            <div className="mt-4 h-9 w-44 animate-pulse rounded-md bg-teal-600" />
          ) : (
            <p className="mt-3 font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {formatRupiah(summary.sisaSaldo)}
            </p>
          )}
          <p className="mt-3 text-xs text-teal-100">
            Total {summary.totalTransaksi} transaksi tercatat
          </p>
        </div>

        {/* Total Pemasukan */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-600">Total Pemasukan</p>
            <ArrowDownLeft className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          </div>
          {isLoading ? (
            <div className="mt-4 h-9 w-40 animate-pulse rounded-md bg-slate-100" />
          ) : (
            <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
              {formatRupiah(summary.totalPemasukan)}
            </p>
          )}
          <p className="mt-3 text-xs text-emerald-700">
            Dana masuk kas kelompok
          </p>
        </div>

        {/* Total Pengeluaran */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-600">Total Pengeluaran</p>
            <ArrowUpRight className="h-5 w-5 text-red-700" aria-hidden="true" />
          </div>
          {isLoading ? (
            <div className="mt-4 h-9 w-40 animate-pulse rounded-md bg-slate-100" />
          ) : (
            <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
              {formatRupiah(summary.totalPengeluaran)}
            </p>
          )}
          <p className="mt-3 text-xs text-red-700">
            Dana keluar untuk kegiatan
          </p>
        </div>
      </section>

      {/* Split Summary: Transfer / Rekening vs Cash / Tunai */}
      <section aria-label="Ringkasan saldo per metode pembayaran" className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-600">
                Saldo Transfer / Rekening
              </p>
              {isLoading ? (
                <div className="mt-2 h-8 w-36 animate-pulse rounded-md bg-slate-100" />
              ) : (
                <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatRupiah(summary.saldoTransfer)}
                </p>
              )}
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Landmark className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Masuk</p>
              {isLoading ? (
                <div className="mt-1 h-5 w-24 animate-pulse rounded bg-slate-100" />
              ) : (
                <p className="mt-0.5 font-mono font-medium text-emerald-700 tabular-nums">
                  +{formatRupiah(summary.transferMasuk)}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-slate-500">Keluar</p>
              {isLoading ? (
                <div className="mt-1 h-5 w-24 animate-pulse rounded bg-slate-100" />
              ) : (
                <p className="mt-0.5 font-mono font-medium text-red-700 tabular-nums">
                  -{formatRupiah(summary.transferKeluar)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-600">
                Saldo Cash / Tunai
              </p>
              {isLoading ? (
                <div className="mt-2 h-8 w-36 animate-pulse rounded-md bg-slate-100" />
              ) : (
                <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatRupiah(summary.saldoCash)}
                </p>
              )}
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Banknote className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Masuk</p>
              {isLoading ? (
                <div className="mt-1 h-5 w-24 animate-pulse rounded bg-slate-100" />
              ) : (
                <p className="mt-0.5 font-mono font-medium text-emerald-700 tabular-nums">
                  +{formatRupiah(summary.cashMasuk)}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-slate-500">Keluar</p>
              {isLoading ? (
                <div className="mt-1 h-5 w-24 animate-pulse rounded bg-slate-100" />
              ) : (
                <p className="mt-0.5 font-mono font-medium text-red-700 tabular-nums">
                  -{formatRupiah(summary.cashKeluar)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Latest 5 Transactions */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            5 Transaksi Terbaru
          </h2>
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 whitespace-nowrap shrink-0 transition-colors hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isLoading ? (
          <div className="divide-y divide-slate-100 px-6">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="space-y-2">
                  <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-36 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : recentTransactions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              Belum ada transaksi yang tercatat
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Riwayat 5 transaksi terakhir akan muncul di sini.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentTransactions.map((tx) => {
              const isIncome = tx.jenis === 'Pemasukan';
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isIncome
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {tx.keterangan || tx.kategori}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span>{formatDateId(tx.tanggal)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tx.kategori}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tx.metode}</span>
                        {tx.nota && (
                          <>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => onViewNota(tx)}
                              className="inline-flex items-center gap-1 font-medium text-teal-700 transition-colors hover:text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                            >
                              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Lihat Nota</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <p
                    className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                      isIncome ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatRupiah(tx.nominal)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
