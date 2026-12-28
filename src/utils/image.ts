const DEFAULT_MAX_WIDTH = 1200;
const DEFAULT_JPEG_QUALITY = 0.7;

export function compressImageToJpeg(
  file: File,
  maxWidth: number = DEFAULT_MAX_WIDTH,
  quality: number = DEFAULT_JPEG_QUALITY,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File yang dipilih harus berupa gambar.'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const sourceWidth = img.naturalWidth || img.width;
        const sourceHeight = img.naturalHeight || img.height;

        if (!sourceWidth || !sourceHeight) {
          throw new Error('Dimensi gambar tidak valid.');
        }

        const scale = sourceWidth > maxWidth ? maxWidth / sourceWidth : 1;
        const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
        const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Browser tidak mendukung kompresi gambar.');
        }

        // Fill white background so transparent PNGs convert cleanly to JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Gagal mengompres gambar.'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca file gambar.'));
    };

    img.src = objectUrl;
  });
}

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const url = rawUrl.trim();
  if (!url) return null;

  // https://drive.google.com/file/d/<FILE_ID>/view...
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileMatch?.[1]) return fileMatch[1];

  // https://drive.google.com/open?id=<FILE_ID> or /uc?id=<FILE_ID> or /thumbnail?id=<FILE_ID>
  const queryMatch = url.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i);
  if (queryMatch?.[1]) return queryMatch[1];

  // https://lh3.googleusercontent.com/d/<FILE_ID>...
  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i);
  if (lh3Match?.[1]) return lh3Match[1];

  return null;
}

export interface NotaImageUrls {
  primary: string;
  fallback: string | null;
  original: string;
}

export function getNotaThumbnailUrls(rawUrl: string): NotaImageUrls {
  const trimmed = rawUrl.trim();
  const fileId = extractGoogleDriveFileId(trimmed);
  if (!fileId) {
    return { primary: trimmed, fallback: null, original: trimmed };
  }
  return {
    primary: `https://drive.google.com/thumbnail?id=${fileId}&sz=w240`,
    fallback: `https://lh3.googleusercontent.com/d/${fileId}=w240`,
    original: trimmed,
  };
}

export function getNotaPreviewUrls(rawUrl: string): NotaImageUrls {
  const trimmed = rawUrl.trim();
  const fileId = extractGoogleDriveFileId(trimmed);
  if (!fileId) {
    return { primary: trimmed, fallback: null, original: trimmed };
  }
  return {
    primary: `https://lh3.googleusercontent.com/d/${fileId}=w1600`,
    fallback: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`,
    original: trimmed,
  };
}
