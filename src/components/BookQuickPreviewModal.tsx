import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  Pencil,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { NewBookItem } from '../types/library';
import {
  buildOpacSearchHref,
  formatDisplayDate,
  toSafeHref,
  toSafeImageSrc,
} from '../utils/url';

interface BookQuickPreviewModalProps {
  books: NewBookItem[];
  selectedIndex: number | null;
  opacUrl: string;
  opacSearchTemplate: string;
  isAdmin: boolean;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
  onEditBook: (book: NewBookItem) => void;
}

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function BookQuickPreviewModal({
  books,
  selectedIndex,
  opacUrl,
  opacSearchTemplate,
  isAdmin,
  onClose,
  onSelectIndex,
  onEditBook,
}: BookQuickPreviewModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copiedCallNo, setCopiedCallNo] = useState(false);
  const [showCampusHint, setShowCampusHint] = useState(false);

  const isOpen =
    selectedIndex !== null && selectedIndex >= 0 && selectedIndex < books.length;
  const book = isOpen ? books[selectedIndex] : null;
  const hasMultiple = books.length > 1;
  const canPrev = isOpen && hasMultiple && selectedIndex > 0;
  const canNext = isOpen && hasMultiple && selectedIndex < books.length - 1;

  // Reset per-book transient UI state when switching books or closing
  useEffect(() => {
    setCopiedCallNo(false);
    setShowCampusHint(false);
  }, [selectedIndex, isOpen]);

  // Lock background scroll and bind Escape / ArrowLeft / ArrowRight shortcuts
  useEffect(() => {
    if (!isOpen || selectedIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowLeft' && selectedIndex > 0) {
        event.preventDefault();
        onSelectIndex(selectedIndex - 1);
      } else if (event.key === 'ArrowRight' && selectedIndex < books.length - 1) {
        event.preventDefault();
        onSelectIndex(selectedIndex + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, selectedIndex, books.length, onClose, onSelectIndex]);

  async function handleCopyCallNumber(callNumber: string) {
    try {
      await navigator.clipboard.writeText(callNumber);
      setCopiedCallNo(true);
      window.setTimeout(() => setCopiedCallNo(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  }

  const safeCover = book ? toSafeImageSrc(book.coverImageUrl) : '';
  const showPhoto = Boolean(book && safeCover && !failedImages[book.id]);
  const bookHref = book
    ? book.catalogUrl
      ? toSafeHref(book.catalogUrl, opacUrl)
      : buildOpacSearchHref(book.title, opacUrl, opacSearchTemplate)
    : opacUrl;
  const isKohaLink = bookHref.includes('172.16.65.240:8000');

  return (
    <AnimatePresence>
      {isOpen && book && selectedIndex !== null && (
        <motion.div
          key="book-quick-preview-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-preview-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.24, ease: EASE_APPLE }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#0F172A]/50 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            key="book-quick-preview-sheet"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 18 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 12 }
            }
            transition={{ duration: prefersReducedMotion ? 0.16 : 0.34, ease: EASE_APPLE }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-[760px] overflow-hidden rounded-[28px] bg-white shadow-[0_32px_90px_rgba(15,23,42,0.28)] ring-1 ring-black/[0.08]"
          >
            {/* Top Studio Cover Stage — Full Uncropped Book Image */}
            <div className="relative flex h-[280px] w-full items-center justify-center overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-[#F5F6F8] to-[#E9ECF1] px-6 pb-6 pt-14 sm:h-[340px] sm:px-10 sm:pb-7 sm:pt-14">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={book.id}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.26, ease: EASE_APPLE }}
                  className="flex h-full w-full items-center justify-center"
                >
                  {showPhoto ? (
                    <img
                      src={safeCover}
                      alt={`${book.title} by ${book.author}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [book.id]: true }))
                      }
                      className="max-h-full max-w-full rounded-xl object-contain shadow-[0_16px_42px_rgba(15,23,42,0.2)] ring-1 ring-black/[0.08]"
                    />
                  ) : (
                    <div className="flex h-full w-full max-w-md flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#172554] to-[#1E3A8A] p-7 text-white shadow-[0_16px_40px_rgba(15,23,42,0.22)]">
                      <div className="flex items-center gap-2 text-xs font-mono tracking-[0.14em] uppercase text-slate-300">
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                        <span>DCS Library · CUSAT</span>
                      </div>
                      <div>
                        <p className="font-serif text-2xl font-semibold leading-snug sm:text-3xl">
                          {book.title}
                        </p>
                        <p className="mt-1.5 text-sm text-slate-300">{book.author}</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Top-Left Volume Counter */}
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 font-mono text-[11px] font-medium text-[#0F172A] shadow-sm ring-1 ring-black/[0.06] backdrop-blur-md tabular-nums">
                  {selectedIndex + 1} / {books.length}
                </span>
              </div>

              {/* Top-Right Frosted Glass Controls (Prev / Next / Close) */}
              <div className="absolute right-4 top-4 flex items-center gap-2">
                {hasMultiple && (
                  <div className="flex items-center gap-1 rounded-full bg-white/90 p-1 shadow-sm ring-1 ring-black/[0.06] backdrop-blur-md">
                    <button
                      type="button"
                      disabled={!canPrev}
                      onClick={() => onSelectIndex(selectedIndex - 1)}
                      aria-label="Previous newly added book"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0F172A] transition-colors hover:bg-slate-200/80 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={!canNext}
                      onClick={() => onSelectIndex(selectedIndex + 1)}
                      aria-label="Next newly added book"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0F172A] transition-colors hover:bg-slate-200/80 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close book quick preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0F172A] shadow-sm ring-1 ring-black/[0.06] backdrop-blur-md transition-colors hover:bg-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Editorial Copy & Specification Sheet */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`content-${book.id}`}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: EASE_APPLE }}
                className="p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#1E3A8A]">
                    {book.category}
                  </span>
                  {book.addedDate && (
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      Added {formatDisplayDate(book.addedDate)}
                    </span>
                  )}
                </div>

                <h2
                  id="book-preview-title"
                  className="mt-2 font-serif text-2xl font-semibold leading-[1.18] tracking-[-0.02em] text-[#0F172A] sm:text-[30px]"
                >
                  {book.title}
                </h2>

                <p className="mt-1.5 text-base font-medium text-slate-500">
                  {book.author}
                </p>

                {book.summary && (
                  <p className="mt-4 text-[15px] leading-[1.68] text-slate-600">
                    {book.summary}
                  </p>
                )}

                {/* Crisp Apple-Style Hairline Metadata Grid */}
                <dl className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:grid-cols-3 sm:gap-5 sm:p-5">
                  <div>
                    <dt className="text-[11px] font-medium tracking-[0.04em] uppercase text-slate-400">
                      Call Number
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                        {book.callNumber || 'New Arrivals Shelf'}
                      </span>
                      {book.callNumber && (
                        <button
                          type="button"
                          onClick={() => void handleCopyCallNumber(book.callNumber)}
                          aria-label="Copy call number"
                          title="Copy call number"
                          className="inline-flex h-6 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-600 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
                        >
                          {copiedCallNo ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium tracking-[0.04em] uppercase text-slate-400">
                      Edition &amp; Publisher
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-[#0F172A]">
                      {book.edition || 'Latest Department Edition'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium tracking-[0.04em] uppercase text-slate-400">
                      Shelf Location
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-[#0F172A]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
                      <span>DCS Library · 2nd Floor</span>
                    </dd>
                  </div>
                </dl>

                {/* Minimal Campus Network Hint when clicking Koha / OPAC */}
                <AnimatePresence initial={false}>
                  {showCampusHint && (
                    <motion.div
                      key="book-campus-hint"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      animate={
                        prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }
                      }
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: EASE_APPLE }}
                      className="overflow-hidden"
                    >
                      <p
                        role="status"
                        className="mt-4 flex items-center gap-2 rounded-r-md border-l-2 border-red-500/80 bg-red-50/60 px-3 py-1.5 text-xs font-medium text-red-700"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0 text-red-500"
                          aria-hidden="true"
                        />
                        <span>
                          OPAC and DCS Koha catalog links are available only inside the CUSAT campus
                          network.
                        </span>
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Action Footer */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2">
                    <a
                      href={bookHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowCampusHint(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap"
                    >
                      <span>{isKohaLink ? 'Open in DCS Koha' : 'Find in CUSAT OPAC'}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditBook(book);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] whitespace-nowrap"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit Book</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
