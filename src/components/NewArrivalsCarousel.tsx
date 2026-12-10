import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { NewBookItem } from '../types/library';
import { buildOpacSearchHref, formatDisplayDate, toSafeHref, toSafeImageSrc } from '../utils/url';
import { BookQuickPreviewModal } from './BookQuickPreviewModal';

interface NewArrivalsCarouselProps {
  books: NewBookItem[];
  opacUrl: string;
  opacSearchTemplate: string;
  isAdmin: boolean;
  onAddBook: () => void;
  onEditBook: (book: NewBookItem) => void;
  onDeleteBook: (book: NewBookItem) => void;
}

export function NewArrivalsCarousel({
  books,
  opacUrl,
  opacSearchTemplate,
  isAdmin,
  onAddBook,
  onEditBook,
  onDeleteBook,
}: NewArrivalsCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(books.length > 1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (previewIndex !== null && previewIndex >= books.length) {
      setPreviewIndex(null);
    }
  }, [books.length, previewIndex]);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < maxScroll - 8);

    const firstCard = el.querySelector<HTMLElement>('[data-book-card]');
    if (firstCard) {
      const cardStride = firstCard.offsetWidth + 20; // gap-5 = 20px
      const idx = Math.round(el.scrollLeft / Math.max(1, cardStride));
      setActiveIndex(Math.min(Math.max(0, idx), Math.max(0, books.length - 1)));
    }
  }, [books.length]);

  useEffect(() => {
    syncScrollState();
    const handleResize = () => syncScrollState();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [syncScrollState, books]);

  function scrollByDirection(direction: 'prev' | 'next') {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>('[data-book-card]');
    const step = firstCard ? firstCard.offsetWidth + 20 : 360;
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  function scrollToIndex(index: number) {
    const el = trackRef.current;
    if (!el) return;
    const cards = el.querySelectorAll<HTMLElement>('[data-book-card]');
    const target = cards[index];
    if (!target) return;
    el.scrollTo({
      left: target.offsetLeft - el.offsetLeft,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  if (books.length === 0 && !isAdmin) {
    return null;
  }

  return (
    <section
      id="new-arrivals"
      aria-labelledby="new-arrivals-heading"
      className="scroll-mt-14 border-b border-slate-200/80 bg-[#F5F5F7]"
    >
      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-11">
        {/* Apple Developer Editorial Shelf Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#1E3A8A]">
              New in the DCS Collection
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2
                id="new-arrivals-heading"
                className="font-serif text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]"
              >
                Newly Added Books
              </h2>
              {books.length > 0 && (
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {books.length} {books.length === 1 ? 'volume' : 'volumes'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <button
                type="button"
                onClick={onAddBook}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Book
              </button>
            )}

            {books.length > 1 && (
              <div className="flex items-center gap-2" aria-label="Carousel navigation">
                <button
                  type="button"
                  onClick={() => scrollByDirection('prev')}
                  disabled={!canPrev}
                  aria-label="Previous newly added books"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white/95 text-[#0F172A] shadow-[0_1px_4px_rgba(15,23,42,0.06)] transition-all hover:bg-white hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByDirection('next')}
                  disabled={!canNext}
                  aria-label="Next newly added books"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white/95 text-[#0F172A] shadow-[0_1px_4px_rgba(15,23,42,0.06)] transition-all hover:bg-white hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Apple Developer Card Track */}
        {books.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-600">
              No newly added books showcased yet. Click &ldquo;Add Book&rdquo; above to feature new
              arrivals.
            </p>
          </div>
        ) : (
          <>
            <div
              ref={trackRef}
              onScroll={syncScrollState}
              className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:px-6 lg:-mx-2 lg:px-2"
            >
              {books.map((book, idx) => {
                const safeCover = toSafeImageSrc(book.coverImageUrl);
                const showPhoto = Boolean(safeCover) && !failedImages[book.id];
                const bookHref = book.catalogUrl
                  ? toSafeHref(book.catalogUrl, opacUrl)
                  : buildOpacSearchHref(book.title, opacUrl, opacSearchTemplate);
                const isKohaLink = bookHref.includes('172.16.65.240:8000');

                return (
                  <motion.article
                    key={book.id}
                    data-book-card
                    role="button"
                    tabIndex={0}
                    aria-label={`Quick preview ${book.title} by ${book.author}`}
                    onClick={() => setPreviewIndex(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPreviewIndex(idx);
                      }
                    }}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(idx * 0.05, 0.25),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative flex w-[292px] shrink-0 snap-start cursor-pointer flex-col overflow-hidden rounded-[20px] border border-black/[0.06] bg-white text-left shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(15,23,42,0.09)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] sm:w-[336px]"
                  >
                    {/* Studio Showcase Media Frame — Full Uncropped Book Cover */}
                    <div className="relative flex h-[228px] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5F6F8] to-[#E8EBF0] p-4 sm:h-[240px]">
                      {showPhoto ? (
                        <img
                          src={safeCover}
                          alt={`${book.title} by ${book.author}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [book.id]: true }))
                          }
                          className="max-h-full max-w-full rounded-lg object-contain shadow-[0_10px_26px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.07] transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between rounded-xl bg-gradient-to-br from-[#0F172A] via-[#172554] to-[#1E3A8A] p-5 text-white shadow-[0_10px_24px_rgba(15,23,42,0.18)]">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-slate-300">
                              DCS CUSAT
                            </span>
                            <BookOpen className="h-4 w-4 text-slate-300" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="font-serif text-lg font-semibold leading-snug line-clamp-2">
                              {book.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-300">{book.author}</p>
                          </div>
                        </div>
                      )}

                      {/* Subtle Apple-style Quick Preview Hover Cue */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        Quick Preview
                      </span>

                      {isAdmin && (
                        <div
                          className="absolute right-3 top-3 flex items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onEditBook(book)}
                            aria-label={`Edit ${book.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0F172A] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#1E3A8A] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBook(book)}
                            aria-label={`Delete ${book.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm backdrop-blur-sm transition-colors hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Apple Developer Editorial Card Copy */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold tracking-[0.04em] uppercase text-[#1E3A8A] truncate">
                            {book.category}
                          </span>
                          {book.callNumber && (
                            <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                              {book.callNumber}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-1.5 text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#0F172A] line-clamp-2">
                          {book.title}
                        </h3>

                        <p className="mt-1 text-sm font-medium text-slate-600 truncate">
                          {book.author}
                        </p>

                        {book.summary && (
                          <p className="mt-2.5 text-[13px] leading-relaxed text-slate-500 line-clamp-2">
                            {book.summary}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                        <span className="truncate text-xs text-slate-500">
                          {book.edition ||
                            (book.addedDate ? `Added ${formatDisplayDate(book.addedDate)}` : 'New Arrival')}
                        </span>
                        <a
                          href={bookHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                        >
                          <span>{isKohaLink ? 'Open Koha' : 'Find in OPAC'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Minimal Apple-Style Progress Dots */}
            {books.length > 1 && (
              <div
                className="mt-3 flex items-center justify-center gap-1.5"
                role="tablist"
                aria-label="Newly added books pages"
              >
                {books.map((book, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Jump to ${book.title}`}
                      onClick={() => scrollToIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        isActive ? 'w-6 bg-[#0F172A]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      <BookQuickPreviewModal
        books={books}
        selectedIndex={previewIndex}
        opacUrl={opacUrl}
        opacSearchTemplate={opacSearchTemplate}
        isAdmin={isAdmin}
        onClose={() => setPreviewIndex(null)}
        onSelectIndex={(nextIndex) => setPreviewIndex(nextIndex)}
        onEditBook={onEditBook}
      />
    </section>
  );
}
