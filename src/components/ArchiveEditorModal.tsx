import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { DepartmentArchiveItem } from '../types/library';

interface ArchiveEditorModalProps {
  open: boolean;
  archive: DepartmentArchiveItem | null;
  onClose: () => void;
  onSave: (
    payload: Omit<DepartmentArchiveItem, 'id' | 'order'>,
    existingId?: string
  ) => Promise<void>;
}

export function ArchiveEditorModal({
  open,
  archive,
  onClose,
  onSave,
}: ArchiveEditorModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('Question Papers');
  const [updatedLabel, setUpdatedLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (archive) {
      setTitle(archive.title);
      setDescription(archive.description);
      setUrl(archive.url);
      setCategory(archive.category);
      setUpdatedLabel(archive.updatedLabel);
    } else {
      setTitle('');
      setDescription('');
      setUrl('https://');
      setCategory('Question Papers');
      setUpdatedLabel('Updated 2026');
    }
  }, [open, archive]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          url: url.trim(),
          category: category.trim() || 'Archive',
          updatedLabel: updatedLabel.trim(),
        },
        archive?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save archive link.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-editor-title"
    >
      <div className="my-8 w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="archive-editor-title"
            className="font-serif text-xl font-semibold text-[#0F172A]"
          >
            {archive ? 'Edit Department Archive' : 'Add DCS Quick Archive'}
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

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="arch-title" className="block text-sm font-medium text-slate-700">
              Archive Title
            </label>
            <input
              id="arch-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., M.Tech AI & Data Science Question Bank"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="arch-url" className="block text-sm font-medium text-slate-700">
              Archive Destination URL
            </label>
            <input
              id="arch-url"
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://dyuthi.cusat.ac.in/"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="arch-cat" className="block text-sm font-medium text-slate-700">
                Collection Type
              </label>
              <input
                id="arch-cat"
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Question Papers"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="arch-updated" className="block text-sm font-medium text-slate-700">
                Date / Batch Note
              </label>
              <input
                id="arch-updated"
                type="text"
                value={updatedLabel}
                onChange={(e) => setUpdatedLabel(e.target.value)}
                placeholder="Updated Nov 2026"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="arch-desc" className="block text-sm font-medium text-slate-700">
              Short Description
            </label>
            <textarea
              id="arch-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what documents or resources are available in this archive."
              className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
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
              {saving ? 'Saving...' : archive ? 'Save Changes' : 'Add Archive'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
