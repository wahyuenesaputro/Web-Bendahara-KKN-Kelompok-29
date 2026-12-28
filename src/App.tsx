import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { DeleteModal } from './components/DeleteModal';
import { Navbar } from './components/Navbar';
import { NotaModal } from './components/NotaModal';
import { PinModal } from './components/PinModal';
import { ToastContainer, type ToastItem } from './components/Toast';
import { Transactions } from './components/Transactions';
import {
  addTransaction,
  deleteTransaction,
  getTransactions,
  isApiConfigured,
  updateTransaction,
  verifyPin,
} from './services/api';
import type {
  ActiveTab,
  Transaction,
  TransactionPayload,
} from './types/transaction';
import { calculateSummary, sortTransactionsNewestFirst } from './utils/format';

const PIN_STORAGE_KEY = 'kkn29_bendahara_pin';

function readStoredPin(): string | null {
  try {
    return window.sessionStorage.getItem(PIN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storePin(pin: string): void {
  try {
    window.sessionStorage.setItem(PIN_STORAGE_KEY, pin);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function clearStoredPin(): void {
  try {
    window.sessionStorage.removeItem(PIN_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [treasurerPin, setTreasurerPin] = useState<string | null>(() => readStoredPin());
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [isVerifyingPin, setIsVerifyingPin] = useState<boolean>(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [previewNota, setPreviewNota] = useState<Transaction | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef<number>(1);
  const apiReady = isApiConfigured();
  const isBendahara = Boolean(treasurerPin);

  const addToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const fetchTransactions = useCallback(async () => {
    if (!apiReady) {
      setTransactions([]);
      setLoadError(
        'Variabel environment VITE_API_URL belum diatur. Isi dengan URL Web App Google Apps Script untuk memuat data Google Sheets.',
      );
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await getTransactions();
      setTransactions(sortTransactionsNewestFirst(data));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal memuat data transaksi.';
      setLoadError(message);
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [apiReady, addToast]);

  useEffect(() => {
    void fetchTransactions();
  }, [fetchTransactions]);

  const summary = useMemo(() => calculateSummary(transactions), [transactions]);
  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions],
  );

  const handleOpenPinModal = () => {
    setPinError(null);
    setIsPinModalOpen(true);
  };

  const handleVerifyPin = async (pin: string) => {
    setPinError(null);
    setIsVerifyingPin(true);
    try {
      const isValid = await verifyPin(pin);
      if (isValid) {
        storePin(pin);
        setTreasurerPin(pin);
        setIsPinModalOpen(false);
        addToast('success', 'Mode bendahara aktif.');
      } else {
        setPinError('PIN salah. Silakan coba lagi.');
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Gagal memverifikasi PIN. Periksa koneksi internet Anda.';
      setPinError(message);
    } finally {
      setIsVerifyingPin(false);
    }
  };

  const handleLock = () => {
    clearStoredPin();
    setTreasurerPin(null);
    addToast('success', 'Akses bendahara dikunci.');
  };

  const handleSaveTransaction = async (
    payload: TransactionPayload,
    editId?: string,
  ): Promise<boolean> => {
    if (!treasurerPin) {
      addToast('error', 'Sesi bendahara tidak aktif. Silakan masukkan PIN kembali.');
      return false;
    }

    setIsSaving(true);
    try {
      if (editId) {
        await updateTransaction(treasurerPin, { id: editId, ...payload });
        addToast('success', 'Transaksi berhasil diperbarui.');
      } else {
        await addTransaction(treasurerPin, payload);
        addToast('success', 'Transaksi berhasil ditambahkan.');
      }
      await fetchTransactions();
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal menyimpan transaksi.';
      addToast('error', message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (tx: Transaction) => {
    if (!treasurerPin) {
      addToast('error', 'Sesi bendahara tidak aktif. Silakan masukkan PIN kembali.');
      return;
    }

    setIsDeleting(true);
    try {
      await deleteTransaction(treasurerPin, tx.id);
      setTransactionToDelete(null);
      addToast('success', 'Transaksi berhasil dihapus.');
      await fetchTransactions();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal menghapus transaksi.';
      addToast('error', message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isBendahara={isBendahara}
        onOpenPinModal={handleOpenPinModal}
        onLock={handleLock}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {loadError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div className="flex-1">
              <p className="font-medium">
                {apiReady ? 'Gagal terhubung ke Google Sheets' : 'Koneksi API belum dikonfigurasi'}
              </p>
              <p className="mt-0.5 text-amber-800">{loadError}</p>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' ? (
          <Dashboard
            summary={summary}
            recentTransactions={recentTransactions}
            isLoading={isLoading}
            onRefresh={() => void fetchTransactions()}
            onViewAll={() => setActiveTab('transaksi')}
            onViewNota={setPreviewNota}
          />
        ) : (
          <Transactions
            transactions={transactions}
            isLoading={isLoading}
            isBendahara={isBendahara}
            isSaving={isSaving}
            onRefresh={() => void fetchTransactions()}
            onSaveTransaction={handleSaveTransaction}
            onRequestDelete={setTransactionToDelete}
            onViewNota={setPreviewNota}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>Kas Bendahara KKN Kelompok 29</p>
          <p>
            {isBendahara ? 'Mode Bendahara (Edit Aktif)' : 'Mode Lihat Saja'}
          </p>
        </div>
      </footer>

      <PinModal
        isOpen={isPinModalOpen}
        onClose={() => {
          if (!isVerifyingPin) {
            setIsPinModalOpen(false);
            setPinError(null);
          }
        }}
        onVerify={handleVerifyPin}
        isSubmitting={isVerifyingPin}
        errorMessage={pinError}
      />

      <DeleteModal
        transaction={transactionToDelete}
        isDeleting={isDeleting}
        onClose={() => {
          if (!isDeleting) {
            setTransactionToDelete(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />

      <NotaModal
        transaction={previewNota}
        onClose={() => setPreviewNota(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
