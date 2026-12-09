import { Pencil } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { LibraryInfoConfig } from '../types/library';

interface LibraryInfoSectionProps {
  libraryInfo: LibraryInfoConfig;
  isAdmin: boolean;
  onEditLibraryInfo: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function LibraryInfoSection({
  libraryInfo,
  isAdmin,
  onEditLibraryInfo,
}: LibraryInfoSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="library-info" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1E3A8A]">Visitor &amp; Member Guide</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Library Hours, Borrowing Rules &amp; Contact
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Essential circulation guidelines, reading room timings, and departmental
            contact details for students, research scholars, and faculty.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onEditLibraryInfo}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] sm:self-auto whitespace-nowrap shrink-0"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit Library Info &amp; Rules
          </button>
        )}
      </motion.div>

      {/* Top Row: Opening Hours & Contact Details */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
          className="rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 sm:p-7 lg:col-span-6"
        >
          <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
            Opening Hours
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Circulation desk closes 15 minutes before reading room closing time.
          </p>

          <dl className="mt-5 divide-y divide-slate-100">
            {libraryInfo.hours.map((entry, idx) => (
              <div
                key={`${entry.label}-${idx}`}
                className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center"
              >
                <dt className="text-[15px] font-medium text-slate-700">{entry.label}</dt>
                <dd className="font-mono text-sm font-medium text-[#0F172A] tabular-nums">
                  {entry.time}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.46, delay: 0.07, ease: EASE_OUT_EXPO }}
          className="rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 sm:p-7 lg:col-span-6"
        >
          <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
            Location &amp; Contact Desk
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            For new book recommendations, No-Dues clearance, or remote access support.
          </p>

          <dl className="mt-5 divide-y divide-slate-100 text-[15px]">
            <div className="py-3.5">
              <dt className="text-xs font-medium text-slate-500">Department &amp; University</dt>
              <dd className="mt-1 font-medium text-[#0F172A]">
                {libraryInfo.contact.department}
              </dd>
              <dd className="text-sm text-slate-600">{libraryInfo.contact.university}</dd>
            </div>
            <div className="py-3.5">
              <dt className="text-xs font-medium text-slate-500">Campus Location</dt>
              <dd className="mt-1 text-slate-700">{libraryInfo.contact.address}</dd>
            </div>
            <div className="grid grid-cols-1 gap-4 py-3.5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">Email</dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${libraryInfo.contact.email}`}
                    className="font-medium text-[#1E3A8A] hover:underline hover:underline-offset-4"
                  >
                    {libraryInfo.contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Phone</dt>
                <dd className="mt-1 font-mono text-sm text-[#0F172A] tabular-nums">
                  {libraryInfo.contact.phone}
                </dd>
              </div>
            </div>
          </dl>
        </motion.div>
      </div>

      {/* Bottom Row: Borrowing Limits Table & Library Rules */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.46, delay: 0.04, ease: EASE_OUT_EXPO }}
          className="rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 sm:p-7 lg:col-span-7"
        >
          <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
            Borrowing Privileges
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Standard issue entitlements by academic membership category.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="pb-3 pr-4">Member Category</th>
                  <th className="pb-3 pr-4 text-right">Max Books</th>
                  <th className="pb-3 pr-4">Loan Period</th>
                  <th className="pb-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[15px]">
                {libraryInfo.borrowingLimits.map((row, idx) => (
                  <tr key={`${row.category}-${idx}`}>
                    <td className="py-3.5 pr-4 font-medium text-[#0F172A]">
                      {row.category}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono font-medium text-[#1E3A8A] tabular-nums">
                      {row.maxBooks}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-sm text-slate-700 tabular-nums whitespace-nowrap">
                      {row.duration}
                    </td>
                    <td className="py-3.5 text-sm text-slate-600">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.46, delay: 0.11, ease: EASE_OUT_EXPO }}
          className="rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 sm:p-7 lg:col-span-5"
        >
          <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
            Library Rules &amp; Conduct
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Please observe these guidelines to preserve a quiet study environment.
          </p>

          <ol className="mt-5 space-y-3.5 text-[15px] leading-relaxed text-slate-700">
            {libraryInfo.rules.map((rule, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="font-mono text-xs font-medium text-[#1E3A8A] pt-1 tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
}
