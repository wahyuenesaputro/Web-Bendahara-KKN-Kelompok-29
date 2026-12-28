import { useEffect, useState } from 'react';
import { ImageIcon } from 'lucide-react';
import { getNotaThumbnailUrls } from '../utils/image';

interface NotaThumbnailProps {
  url: string;
  alt: string;
  onClick?: () => void;
  sizeClass?: string;
}

export function NotaThumbnail({
  url,
  alt,
  onClick,
  sizeClass = 'h-10 w-10',
}: NotaThumbnailProps) {
  const urls = getNotaThumbnailUrls(url);
  const [src, setSrc] = useState(urls.primary);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const nextUrls = getNotaThumbnailUrls(url);
    setSrc(nextUrls.primary);
    setHasError(false);
  }, [url]);

  const handleError = () => {
    if (urls.fallback && src !== urls.fallback) {
      setSrc(urls.fallback);
    } else {
      setHasError(true);
    }
  };

  const content = hasError ? (
    <span className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-500">
      <ImageIcon className="h-4 w-4" aria-hidden="true" />
    </span>
  ) : (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={handleError}
      className="h-full w-full object-cover"
    />
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Lihat foto nota: ${alt}`}
        title="Lihat Nota"
        className={`inline-flex ${sizeClass} shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition-transform hover:scale-105 hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700`}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={`inline-flex ${sizeClass} shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50`}
    >
      {content}
    </span>
  );
}
