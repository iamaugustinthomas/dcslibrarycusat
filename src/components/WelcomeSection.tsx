import { useEffect, useState } from 'react';
import { Image as ImageIcon, Pencil } from 'lucide-react';
import type { WelcomeSectionConfig } from '../types/library';
import { toSafeImageSrc } from '../utils/url';

interface WelcomeSectionProps {
  welcome: WelcomeSectionConfig;
  isAdmin: boolean;
  onEditWelcome: () => void;
}

const KEY_DISCIPLINES = [
  'Artificial Intelligence',
  'Data Science',
  'Machine Learning',
  'Software Engineering',
  'Computer Networks',
  'Cybersecurity & Emerging Technologies',
];

export function WelcomeSection({
  welcome,
  isAdmin,
  onEditWelcome,
}: WelcomeSectionProps) {
  const safeImageUrl = toSafeImageSrc(welcome.imageUrl);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [safeImageUrl]);

  return (
    <section
      id="about"
      aria-labelledby="welcome-heading"
      className="border-b border-slate-200 bg-[#F8FAFC]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <p className="text-sm font-medium text-[#1E3A8A]">
              About the Department Library · CUSAT
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onEditWelcome}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Welcome &amp; Photo
              </button>
            )}
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            <div className="lg:col-span-7">
              <h2
                id="welcome-heading"
                className="font-serif text-2xl font-semibold leading-snug tracking-tight text-[#0F172A] sm:text-3xl"
              >
                {welcome.heading}
              </h2>

              <div className="mt-5 max-w-2xl space-y-4 text-base leading-relaxed text-slate-700">
                {welcome.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              {safeImageUrl && !imgError ? (
                <div className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <img
                    src={safeImageUrl}
                    alt="Department of Computer Science Library at CUSAT"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-56 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] sm:h-64"
                  />
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={onEditWelcome}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#1E3A8A] hover:text-white"
                    >
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Change Image
                    </button>
                  )}
                </div>
              ) : null}

              <div className="border-t border-slate-200 pt-5">
                <p className="text-xs font-semibold text-slate-500">
                  Core Subject Holdings
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-y-2 text-sm text-slate-700 sm:grid-cols-2 sm:gap-x-4">
                  {KEY_DISCIPLINES.map((subject, idx) => (
                    <li key={subject} className="flex items-baseline gap-2">
                      <span className="font-mono text-xs text-[#1E3A8A] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{subject}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
