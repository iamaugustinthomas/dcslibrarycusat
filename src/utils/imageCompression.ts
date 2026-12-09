export const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024;
export const MAX_COMPRESS_INPUT_BYTES = 25 * 1024 * 1024;

export type CompressOutputFormat = 'image/webp' | 'image/jpeg';

export interface CompressedImageResult {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalSizeBytes: number;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function loadImageElement(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: CompressOutputFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Image compression is not supported for this file.'));
          return;
        }
        resolve(blob);
      },
      format,
      quality
    );
  });
}

export async function compressImageFile(
  file: File,
  options: {
    maxWidth: number;
    quality: number;
    format: CompressOutputFormat;
  }
): Promise<CompressedImageResult> {
  if (file.size > MAX_COMPRESS_INPUT_BYTES) {
    throw new Error('Source image is larger than 25 MB. Please select a smaller file.');
  }

  const { img, objectUrl } = await loadImageElement(file);
  try {
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;
    if (!naturalWidth || !naturalHeight) {
      throw new Error('Image dimensions could not be read.');
    }

    const scale = naturalWidth > options.maxWidth ? options.maxWidth / naturalWidth : 1;
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to initialize canvas for image compression.');
    }

    if (options.format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const blob = await canvasToBlob(canvas, options.format, options.quality);
    const actualMime =
      blob.type === 'image/webp' || blob.type === 'image/jpeg' ? blob.type : 'image/jpeg';
    const ext = actualMime === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'library-image';
    const compressedFile = new File([blob], `${baseName}-compressed.${ext}`, {
      type: actualMime,
    });
    const previewUrl = URL.createObjectURL(compressedFile);

    return {
      file: compressedFile,
      previewUrl,
      width: targetWidth,
      height: targetHeight,
      sizeBytes: compressedFile.size,
      originalSizeBytes: file.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
