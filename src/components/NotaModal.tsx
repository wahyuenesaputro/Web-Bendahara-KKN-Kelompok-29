import { useEffect, useState } from 'react';
import { ExternalLink, ImageOff, Loader2, X } from 'lucide-react';
import type { Transaction } from '../types/transaction';
import { formatDateId } from '../utils/format';
import { getNotaPreviewUrls } from '../utils/image';

interface NotaModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export function NotaModal({ transaction, onClose }: NotaModalProps) {
  const rawUrl = transaction?.nota || '';
  const urls = getNotaPreviewUrls(rawUrl);
  const [src, setSrc] = useState(urls.primary);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!transaction) return;
    const nextUrls = getNotaPreviewUrls(transaction.nota);
    setSrc(nextUrls.primary);
    setIsLoaded(false);
    setHasError(false);
  }, [transaction]);

  useEffect(() => {
    if (!transaction) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction || !transaction.nota) return null;

  const title = transaction.keterangan || transaction.kategori || 'Nota Transaksi';

  const handleImageError = () => {
    if (urls.fallback && src !== urls.fallback) {
      setSrc(urls.fallback);
    } else {
      setIsLoaded(true);
      setHasError(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nota-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-modal-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="nota-modal-title"
              className="truncate text-base font-semibold text-slate-900"
            >
              Nota: {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatDateId(transaction.tanggal)} · {transaction.kategori} ·{' '}
              {transaction.metode}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup preview nota"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Image Viewport */}
        <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-auto bg-slate-100 p-4 sm:p-6">
          {!isLoaded && !hasError && (
            <div className="flex flex-col items-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-teal-700" aria-hidden="true" />
              <span>Memuat gambar nota...</span>
            </div>
          )}

          {hasError ? (
            <div className="flex max-w-sm flex-col items-center rounded-xl border border-slate-200 bg-white p-6 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <ImageOff className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900">
                Preview gambar tidak dapat dimuat
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pastikan izin file di Google Drive diatur ke &ldquo;Siapa saja
                yang memiliki link&rdquo;, atau buka langsung di tab baru.
              </p>
              <a
                href={urls.original}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-medium text-white transition-colors hover:bg-teal-800"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buka di tab baru</span>
              </a>
            </div>
          ) : (
            <img
              src={src}
              alt={`Foto nota ${title}`}
              referrerPolicy="no-referrer"
              onLoad={() => setIsLoaded(true)}
              onError={handleImageError}
              className={`max-h-[65vh] w-auto rounded-lg object-contain transition-opacity ${
                isLoaded ? 'opacity-100' : 'absolute opacity-0'
              }`}
            />
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5">
          <a
            href={urls.original}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <ExternalLink className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Buka di tab baru</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg bg-teal-700 px-5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
