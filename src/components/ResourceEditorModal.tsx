import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { ResourceCategory, ResourceLinkItem } from '../types/library';
import { PORTAL_IMAGE_PRESETS } from '../utils/url';
import { ImagePickerControl } from './ImagePickerControl';
import { PortalVisualHeader } from './PortalVisualHeader';

interface ResourceEditorModalProps {
  open: boolean;
  resource: ResourceLinkItem | null;
  onClose: () => void;
  onSave: (payload: Omit<ResourceLinkItem, 'id' | 'order'>, existingId?: string) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
}

const CATEGORIES: ResourceCategory[] = [
  'CUSAT Portals',
  'E-Journals & Databases',
  'Theses & Repositories',
  'E-Books & Research',
];

const MOTIF_OPTIONS: Array<{ value: ResourceLinkItem['motifStyle']; label: string }> = [
  { value: 'campus', label: 'University Campus' },
  { value: 'catalog', label: 'OPAC Catalog' },
  { value: 'repository', label: 'Theses Archive' },
  { value: 'journals', label: 'E-Journals' },
  { value: 'ebooks', label: 'Academic e-Books' },
  { value: 'network', label: 'Research Network' },
  { value: 'data', label: 'Data & Statistics' },
  { value: 'legal', label: 'Legal Index' },
];

export function ResourceEditorModal({
  open,
  resource,
  onClose,
  onSave,
  onUploadImage,
}: ResourceEditorModalProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('CUSAT Portals');
  const [imageUrl, setImageUrl] = useState('');
  const [monogram, setMonogram] = useState('');
  const [motifStyle, setMotifStyle] = useState<ResourceLinkItem['motifStyle']>('campus');
  const [featured, setFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (resource) {
      setTitle(resource.title);
      setUrl(resource.url);
      setDescription(resource.description);
      setCategory(resource.category);
      setImageUrl(resource.imageUrl);
      setMonogram(resource.monogram);
      setMotifStyle(resource.motifStyle);
      setFeatured(resource.featured);
    } else {
      setTitle('');
      setUrl('https://');
      setDescription('');
      setCategory('E-Journals & Databases');
      setImageUrl('');
      setMonogram('');
      setMotifStyle('journals');
      setFeatured(false);
    }
  }, [open, resource]);

  if (!open) return null;

  const previewResource: ResourceLinkItem = {
    id: resource?.id ?? 'preview',
    title: title.trim() || 'Portal Title Preview',
    description: description.trim() || 'Short portal description preview.',
    url: url.trim() || 'https://cusat.ac.in/',
    imageUrl: imageUrl.trim(),
    category,
    featured,
    order: 0,
    monogram: monogram.trim().toUpperCase() || title.trim().slice(0, 2).toUpperCase() || 'CS',
    motifStyle,
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          url: url.trim(),
          description: description.trim(),
          category,
          imageUrl: imageUrl.trim(),
          monogram: monogram.trim().toUpperCase(),
          motifStyle,
          featured,
        },
        resource?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save resource.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-editor-title"
    >
      <div className="my-8 w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="resource-editor-title"
            className="font-serif text-xl font-semibold text-[#0F172A]"
          >
            {resource ? 'Edit Resource Portal & Image' : 'Add Digital Resource Portal'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[82vh] overflow-y-auto px-6 py-5">
          {/* Live Visual Header Preview */}
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <PortalVisualHeader resource={previewResource} />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <ImagePickerControl
                id="res-image"
                label="Card Image / Thumbnail"
                value={imageUrl}
                presets={PORTAL_IMAGE_PRESETS}
                onChange={setImageUrl}
                onUploadFile={onUploadImage}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="res-title" className="block text-sm font-medium text-slate-700">
                Portal Title
              </label>
              <input
                id="res-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., IEEE Xplore Digital Library"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="res-url" className="block text-sm font-medium text-slate-700">
                Destination URL
              </label>
              <input
                id="res-url"
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.edu/"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="res-category" className="block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                id="res-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ResourceCategory)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="res-monogram" className="block text-sm font-medium text-slate-700">
                  Badge Letters
                </label>
                <input
                  id="res-monogram"
                  type="text"
                  maxLength={3}
                  value={monogram}
                  onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                  placeholder="CS"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm uppercase text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="res-motif" className="block text-sm font-medium text-slate-700">
                  Graphic Style
                </label>
                <select
                  id="res-motif"
                  value={motifStyle}
                  onChange={(e) =>
                    setMotifStyle(e.target.value as ResourceLinkItem['motifStyle'])
                  }
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                >
                  {MOTIF_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="res-desc" className="block text-sm font-medium text-slate-700">
                Short Description (1–2 lines)
              </label>
              <textarea
                id="res-desc"
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief explanation of what students and researchers can access here."
                className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A]"
                />
                <span>Highlight as featured primary portal at the top of the directory</span>
              </label>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172554] disabled:opacity-60"
            >
              {saving ? 'Saving...' : resource ? 'Save Changes' : 'Add Portal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
