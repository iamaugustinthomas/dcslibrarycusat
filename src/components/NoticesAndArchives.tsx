import { ArrowUpRight, Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { DepartmentArchiveItem, NoticeItem } from '../types/library';
import { formatDisplayDate, toSafeHref } from '../utils/url';

interface NoticesAndArchivesProps {
  notices: NoticeItem[];
  archives: DepartmentArchiveItem[];
  isAdmin: boolean;
  onAddNotice: () => void;
  onEditNotice: (notice: NoticeItem) => void;
  onTogglePinNotice: (notice: NoticeItem) => void;
  onDeleteNotice: (notice: NoticeItem) => void;
  onAddArchive: () => void;
  onEditArchive: (archive: DepartmentArchiveItem) => void;
  onDeleteArchive: (archive: DepartmentArchiveItem) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function NoticesAndArchives({
  notices,
  archives,
  isAdmin,
  onAddNotice,
  onEditNotice,
  onTogglePinNotice,
  onDeleteNotice,
  onAddArchive,
  onEditArchive,
  onDeleteArchive,
}: NoticesAndArchivesProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Department Notice Board */}
          <div id="notices" className="lg:col-span-7">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5"
            >
              <div>
                <p className="text-sm font-medium text-[#1E3A8A]">Department Notice Board</p>
                <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
                  Recent Library Notices
                </h2>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onAddNotice}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Notice
                </button>
              )}
            </motion.div>

            {notices.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-8 text-center text-sm text-slate-600">
                No notices posted yet.
              </div>
            ) : (
              <div className="mt-2 divide-y divide-slate-200">
                {notices.map((notice, idx) => (
                  <motion.article
                    key={notice.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.42,
                      delay: Math.min(idx * 0.05, 0.2),
                      ease: EASE_OUT_EXPO,
                    }}
                    className="py-6 first:pt-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          {notice.pinned && (
                            <>
                              <span className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A]">
                                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                                Pinned
                              </span>
                              <span aria-hidden="true">·</span>
                            </>
                          )}
                          <time
                            dateTime={notice.date}
                            className="font-mono font-medium text-slate-700 tabular-nums"
                          >
                            {formatDisplayDate(notice.date)}
                          </time>
                          <span aria-hidden="true">·</span>
                          <span>{notice.category}</span>
                        </div>

                        <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-[#0F172A]">
                          {notice.title}
                        </h3>

                        <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                          {notice.content}
                        </p>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onTogglePinNotice(notice)}
                            aria-label={notice.pinned ? 'Unpin notice' : 'Pin notice'}
                            title={notice.pinned ? 'Unpin notice' : 'Pin notice'}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                              notice.pinned
                                ? 'border-[#1E3A8A] bg-[#EFF4FB] text-[#1E3A8A]'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditNotice(notice)}
                            aria-label={`Edit ${notice.title}`}
                            title="Edit notice"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNotice(notice)}
                            aria-label={`Delete ${notice.title}`}
                            title="Delete notice"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          {/* DCS Quick Archives */}
          <div id="archives" className="lg:col-span-5">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.46, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5"
            >
              <div>
                <p className="text-sm font-medium text-[#1E3A8A]">Department Collections</p>
                <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
                  DCS Quick Archives
                </h2>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onAddArchive}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Archive
                </button>
              )}
            </motion.div>

            {archives.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-8 text-center text-sm text-slate-600">
                No department archives added yet.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {archives.map((archive, index) => (
                  <motion.article
                    key={archive.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.42,
                      delay: Math.min(0.06 + index * 0.055, 0.24),
                      ease: EASE_OUT_EXPO,
                    }}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-[0_8px_24px_rgba(15,23,42,0.05)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{archive.category}</span>
                        {archive.updatedLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{archive.updatedLabel}</span>
                          </>
                        )}
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditArchive(archive)}
                            aria-label={`Edit ${archive.title}`}
                            title="Edit archive"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteArchive(archive)}
                            aria-label={`Delete ${archive.title}`}
                            title="Delete archive"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-[#0F172A]">
                      {archive.title}
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {archive.description}
                    </p>

                    <div className="mt-4">
                      <a
                        href={toSafeHref(archive.url, '#')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] transition-colors hover:text-[#0F172A] hover:underline hover:underline-offset-4"
                      >
                        <span>Open Archive</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
