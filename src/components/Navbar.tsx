import { Lock, Unlock } from 'lucide-react';
import type { ActiveTab } from '../types/transaction';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isBendahara: boolean;
  onOpenPinModal: () => void;
  onLock: () => void;
}

export function Navbar({
  activeTab,
  onTabChange,
  isBendahara,
  onOpenPinModal,
  onLock,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onTabChange('dashboard')}
          className="inline-flex min-w-0 items-center gap-2 text-left text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 sm:gap-2.5 sm:text-lg"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white sm:h-9 sm:w-9">
            <img
              src="/assets/aistudio/KKN_Desa_Bedagung_2026_logo__3__ec83cd19.jpg"
              alt="Logo KKN Desa Bedagung Kelompok 29"
              className="h-full w-full scale-[1.42] object-cover"
              referrerPolicy="no-referrer"
            />
          </span>
          <span>Kas Bendahara KKN 29</span>
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 md:flex"
        >
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
              activeTab === 'dashboard'
                ? 'text-teal-700'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dashboard
            {activeTab === 'dashboard' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-700" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('transaksi')}
            className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
              activeTab === 'transaksi'
                ? 'text-teal-700'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Transaksi
            {activeTab === 'transaksi' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-700" />
            )}
          </button>
        </nav>

        <div className="flex shrink-0 items-center">
          {isBendahara ? (
            <button
              type="button"
              onClick={onLock}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:px-4"
            >
              <Lock className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Kunci</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPinModal}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-3.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:px-4"
            >
              <Unlock className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Akses Bendahara</span>
              <span className="sm:hidden">Bendahara</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Tab Navigation */}
      <nav
        aria-label="Navigasi seluler"
        className="flex border-t border-slate-100 px-4 md:hidden"
      >
        <button
          type="button"
          onClick={() => onTabChange('dashboard')}
          className={`relative flex-1 py-2.5 text-center text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'dashboard'
              ? 'text-teal-700'
              : 'text-slate-600'
          }`}
        >
          Dashboard
          {activeTab === 'dashboard' && (
            <span className="absolute inset-x-4 bottom-0 h-0.5 bg-teal-700" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onTabChange('transaksi')}
          className={`relative flex-1 py-2.5 text-center text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'transaksi'
              ? 'text-teal-700'
              : 'text-slate-600'
          }`}
        >
          Transaksi
          {activeTab === 'transaksi' && (
            <span className="absolute inset-x-4 bottom-0 h-0.5 bg-teal-700" />
          )}
        </button>
      </nav>
    </header>
  );
}
