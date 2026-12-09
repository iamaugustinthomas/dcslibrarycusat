import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { CheckCircle2, ImagePlus, SlidersHorizontal, Upload, X } from 'lucide-react';
import {
  compressImageFile,
  formatFileSize,
  MAX_UPLOAD_BYTES,
  type CompressedImageResult,
  type CompressOutputFormat,
} from '../utils/imageCompression';
import { IMAGE_GALLERY_PRESETS, toSafeImageSrc } from '../utils/url';

interface ImagePickerControlProps {
  id: string;
  label: string;
  value: string;
  allowEmptyGraphic?: boolean;
  emptyGraphicLabel?: string;
  showInlinePreview?: boolean;
  presets?: ReadonlyArray<{ label: string; url: string }>;
  onChange: (nextUrl: string) => void;
  onUploadFile: (file: File) => Promise<string>;
}

const MAX_WIDTH_OPTIONS = [1920, 1600, 1280, 960] as const;

export function ImagePickerControl({
  id,
  label,
  value,
  allowEmptyGraphic = true,
  emptyGraphicLabel = 'Use Institutional Graphic',
  showInlinePreview = false,
  presets = IMAGE_GALLERY_PRESETS,
  onChange,
  onUploadFile,
}: ImagePickerControlProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Oversized image compression state (> 2.5 MB)
  const [oversizedFile, setOversizedFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState<number>(1600);
  const [outputFormat, setOutputFormat] = useState<CompressOutputFormat>('image/webp');
  const [compressing, setCompressing] = useState(false);
  const [compressedResult, setCompressedResult] = useState<CompressedImageResult | null>(null);

  const safePreviewSrc = toSafeImageSrc(value);

  // Clean up object URL when preview changes or component unmounts
  useEffect(() => {
    const urlToRevoke = compressedResult?.previewUrl;
    return () => {
      if (urlToRevoke) {
        URL.revokeObjectURL(urlToRevoke);
      }
    };
  }, [compressedResult]);

  // Run compression automatically when an oversized file is selected or settings change
  useEffect(() => {
    if (!oversizedFile) return;

    let cancelled = false;
    setCompressing(true);
    setUploadError('');

    void compressImageFile(oversizedFile, {
      maxWidth,
      quality,
      format: outputFormat,
    })
      .then((result) => {
        if (cancelled) {
          URL.revokeObjectURL(result.previewUrl);
          return;
        }
        setCompressedResult(result);
      })
      .catch((err) => {
        if (cancelled) return;
        setCompressedResult(null);
        setUploadError(err instanceof Error ? err.message : 'Unable to compress image.');
      })
      .finally(() => {
        if (!cancelled) {
          setCompressing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [oversizedFile, maxWidth, quality, outputFormat]);

  function clearCompressionState() {
    setOversizedFile(null);
    setCompressedResult(null);
    setUploadError('');
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError('');
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowedTypes.has(file.type)) {
      setUploadError('Please choose a JPEG, PNG, or WebP image file.');
      return;
    }

    // If image exceeds 2.5 MB, open interactive compress & preview workflow
    if (file.size > MAX_UPLOAD_BYTES) {
      setQuality(0.8);
      setMaxWidth(1600);
      setOutputFormat('image/webp');
      setCompressedResult(null);
      setOversizedFile(file);
      return;
    }

    clearCompressionState();
    setUploading(true);
    try {
      const uploadedUrl = await onUploadFile(file);
      onChange(uploadedUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  }

  async function handleUploadCompressed() {
    if (!compressedResult) return;
    if (compressedResult.sizeBytes > MAX_UPLOAD_BYTES) {
      setUploadError(
        'Compressed image is still above 2.5 MB. Lower the quality slider or max width first.'
      );
      return;
    }

    setUploadError('');
    setUploading(true);
    try {
      const uploadedUrl = await onUploadFile(compressedResult.file);
      onChange(uploadedUrl);
      clearCompressionState();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload compressed image.');
    } finally {
      setUploading(false);
    }
  }

  const savingsPercent =
    compressedResult && compressedResult.originalSizeBytes > 0
      ? Math.max(
          0,
          Math.round(
            (1 - compressedResult.sizeBytes / compressedResult.originalSizeBytes) * 100
          )
        )
      : 0;
  const compressedReady =
    Boolean(compressedResult) && (compressedResult?.sizeBytes ?? Infinity) <= MAX_UPLOAD_BYTES;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#1E3A8A] bg-[#EFF4FB] px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A] hover:text-white disabled:opacity-60 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {uploading ? 'Uploading...' : 'Upload Image from Device'}
          </button>
        </div>
      </div>

      {/* Interactive Compression & Preview Box for Images > 2.5 MB */}
      {oversizedFile && (
        <div className="rounded-lg border border-[#1E3A8A]/30 bg-[#F8FAFC] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 shrink-0 text-[#1E3A8A]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Compress Large Image Before Upload
                </p>
                <p className="text-xs text-slate-600">
                  <span className="font-medium text-[#0F172A]">{oversizedFile.name}</span> is{' '}
                  <span className="font-mono font-medium tabular-nums">
                    {formatFileSize(oversizedFile.size)}
                  </span>{' '}
                  (limit is 2.5 MB). Review the compressed preview below and upload.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearCompressionState}
              aria-label="Cancel compression"
              className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
            {/* Live Compressed Image Preview */}
            <div className="sm:col-span-5">
              <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
                {compressedResult ? (
                  <img
                    src={compressedResult.previewUrl}
                    alt="Compressed image preview"
                    className="h-36 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center text-xs text-slate-500">
                    {compressing ? 'Compressing preview...' : 'Preparing preview...'}
                  </div>
                )}
              </div>
              {compressedResult && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-600">
                  <span className="font-mono tabular-nums">
                    {compressedResult.width} × {compressedResult.height} px
                  </span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {formatFileSize(compressedResult.sizeBytes)} ({savingsPercent}% smaller)
                  </span>
                </div>
              )}
            </div>

            {/* Compression Controls */}
            <div className="flex flex-col justify-between gap-3 sm:col-span-7">
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`${id}-quality`} className="font-medium text-slate-700">
                      Compression Quality
                    </label>
                    <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                      {Math.round(quality * 100)}%
                    </span>
                  </div>
                  <input
                    id={`${id}-quality`}
                    type="range"
                    min={0.45}
                    max={0.92}
                    step={0.05}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="mt-1 w-full accent-[#1E3A8A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor={`${id}-width`} className="block text-xs font-medium text-slate-700">
                      Max Width
                    </label>
                    <select
                      id={`${id}-width`}
                      value={maxWidth}
                      onChange={(e) => setMaxWidth(Number(e.target.value))}
                      className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 font-mono text-xs text-[#0F172A]"
                    >
                      {MAX_WIDTH_OPTIONS.map((w) => (
                        <option key={w} value={w}>
                          {w} px
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`${id}-format`} className="block text-xs font-medium text-slate-700">
                      Format
                    </label>
                    <select
                      id={`${id}-format`}
                      value={outputFormat}
                      onChange={(e) =>
                        setOutputFormat(e.target.value as CompressOutputFormat)
                      }
                      className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-[#0F172A]"
                    >
                      <option value="image/webp">WebP (Smallest)</option>
                      <option value="image/jpeg">JPEG (Standard)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                <div className="text-xs">
                  {compressing ? (
                    <span className="text-slate-500">Updating preview...</span>
                  ) : compressedReady ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Ready to upload
                    </span>
                  ) : (
                    <span className="font-medium text-amber-800">
                      Still over 2.5 MB — lower quality or width
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearCompressionState}
                    disabled={uploading}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={uploading || compressing || !compressedReady}
                    onClick={() => void handleUploadCompressed()}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#172554] disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {uploading ? 'Uploading...' : 'Upload Compressed Image'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showInlinePreview && !oversizedFile && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          {safePreviewSrc ? (
            <img
              src={safePreviewSrc}
              alt={label}
              referrerPolicy="no-referrer"
              className="h-40 w-full object-cover"
            />
          ) : (
            <div className="flex h-32 items-center justify-center gap-2 text-xs text-slate-500">
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>No custom photo selected</span>
            </div>
          )}
        </div>
      )}

      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Upload an image above, paste an https:// image URL, or pick a preset below"
        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
      />

      {uploadError && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {uploadError}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {allowEmptyGraphic && (
          <button
            type="button"
            onClick={() => onChange('')}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              !value
                ? 'border-[#1E3A8A] bg-[#EFF4FB] text-[#1E3A8A]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {emptyGraphicLabel}
          </button>
        )}
        {presets.map((preset) => (
          <button
            key={preset.url}
            type="button"
            onClick={() => onChange(preset.url)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              value === preset.url
                ? 'border-[#1E3A8A] bg-[#EFF4FB] text-[#1E3A8A]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Supports JPEG, PNG, or WebP uploads. Images larger than 2.5 MB automatically open the
        built-in compressor with live preview before upload.
      </p>
    </div>
  );
}
