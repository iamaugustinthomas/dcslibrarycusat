import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { NewBookItem } from '../types/library';
import { BOOK_COVER_PRESETS } from '../utils/url';
import { ImagePickerControl } from './ImagePickerControl';

interface BookEditorModalProps {
  open: boolean;
  book: NewBookItem | null;
  onClose: () => void;
  onSave: (payload: Omit<NewBookItem, 'id' | 'order'>, existingId?: string) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
}

export function BookEditorModal({
  open,
  book,
  onClose,
  onSave,
  onUploadImage,
}: BookEditorModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Artificial Intelligence');
  const [edition, setEdition] = useState('');
  const [callNumber, setCallNumber] = useState('');
  const [addedDate, setAddedDate] = useState('');
  const [summary, setSummary] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [catalogUrl, setCatalogUrl] = useState('http://172.16.65.240:8000/');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (book) {
      setTitle(book.title);
      setAuthor(book.author);
      setCategory(book.category || 'Computer Science');
      setEdition(book.edition);
      setCallNumber(book.callNumber);
      setAddedDate(book.addedDate || new Date().toISOString().slice(0, 10));
      setSummary(book.summary);
      setCoverImageUrl(book.coverImageUrl);
      setCatalogUrl(book.catalogUrl || 'http://172.16.65.240:8000/');
    } else {
      setTitle('');
      setAuthor('');
      setCategory('Artificial Intelligence');
      setEdition('');
      setCallNumber('');
      setAddedDate(new Date().toISOString().slice(0, 10));
      setSummary('');
      setCoverImageUrl(BOOK_COVER_PRESETS[0].url);
      setCatalogUrl('http://172.16.65.240:8000/');
    }
  }, [open, book]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSave(
        {
          title: title.trim(),
          author: author.trim(),
          category: category.trim() || 'Computer Science',
          edition: edition.trim(),
          callNumber: callNumber.trim(),
          addedDate: addedDate.trim(),
          summary: summary.trim(),
          coverImageUrl: coverImageUrl.trim(),
          catalogUrl: catalogUrl.trim(),
        },
        book?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save book.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-editor-title"
    >
      <div className="my-6 w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="book-editor-title" className="font-serif text-xl font-semibold text-[#0F172A]">
              {book ? 'Edit Newly Added Book' : 'Add Newly Added Book'}
            </h2>
            <p className="text-xs text-slate-500">
              Featured in the Newly Added Books showcase above the hero section.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] space-y-4 overflow-y-auto px-6 py-5">
          <div>
            <label htmlFor="book-title" className="block text-sm font-medium text-slate-700">
              Book Title
            </label>
            <input
              id="book-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Operating System Concepts"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="book-author" className="block text-sm font-medium text-slate-700">
                Author(s)
              </label>
              <input
                id="book-author"
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g., Abraham Silberschatz"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="book-category" className="block text-sm font-medium text-slate-700">
                Subject / Discipline
              </label>
              <input
                id="book-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Machine Learning"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="book-edition" className="block text-sm font-medium text-slate-700">
                Edition / Publisher
              </label>
              <input
                id="book-edition"
                type="text"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                placeholder="4th Ed. · MIT Press"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="book-call" className="block text-sm font-medium text-slate-700">
                Call Number
              </label>
              <input
                id="book-call"
                type="text"
                value={callNumber}
                onChange={(e) => setCallNumber(e.target.value)}
                placeholder="005.43 SIL"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="book-date" className="block text-sm font-medium text-slate-700">
                Date Added
              </label>
              <input
                id="book-date"
                type="date"
                value={addedDate}
                onChange={(e) => setAddedDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="book-summary" className="block text-sm font-medium text-slate-700">
              Short Overview
            </label>
            <textarea
              id="book-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-line highlight of key topics covered in this book..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="book-catalog-url" className="block text-sm font-medium text-slate-700">
              Koha / OPAC Link (optional)
            </label>
            <input
              id="book-catalog-url"
              type="url"
              value={catalogUrl}
              onChange={(e) => setCatalogUrl(e.target.value)}
              placeholder="Enter Koha or OPAC catalog URL"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <ImagePickerControl
            id="book-cover-image"
            label="Book Cover / Showcase Photo"
            value={coverImageUrl}
            allowEmptyGraphic
            emptyGraphicLabel="Use Navy Hardcover Card"
            showInlinePreview
            presets={BOOK_COVER_PRESETS}
            onChange={setCoverImageUrl}
            onUploadFile={onUploadImage}
          />

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172554] disabled:opacity-60"
            >
              {busy ? 'Saving...' : book ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
