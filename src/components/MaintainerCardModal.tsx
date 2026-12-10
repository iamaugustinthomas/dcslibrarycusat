import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Linkedin, X } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import { CheckmarkBadge01Icon, FingerPrintIcon } from '@hugeicons/core-free-icons';
import ReflectiveCard from './ReflectiveCard';

interface MaintainerCardModalProps {
  open: boolean;
  onClose: () => void;
}

export function MaintainerCardModal({ open, onClose }: MaintainerCardModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Portal Developer ID Card"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex w-full max-w-[356px] flex-col items-center gap-4"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close developer card"
              className="flex h-10 w-10 cursor-pointer items-center justify-center self-end rounded-full border border-white/15 bg-slate-900/75 text-slate-200 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <ReflectiveCard
              webcam={false}
              tint="#f3cf8a"
              metalness={1}
              roughness={0.3}
              blurStrength={6}
              shine={1.1}
              glare={0.5}
              width={356}
              height={500}
              radius={24}
              intro
            >
              <div className="flex h-full flex-col justify-between p-1 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">
                {/* Top Engraved Header */}
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5dda4]">
                    <HugeiconsIcon
                      icon={CheckmarkBadge01Icon}
                      size={15}
                      strokeWidth={1.9}
                    />
                    Developer
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-200/70">
                    DCS · CUSAT
                  </span>
                </div>

                {/* Centered Engraved Monogram Emblem */}
                <div className="flex flex-1 items-center justify-center py-4">
                  <div
                    aria-hidden="true"
                    className="relative flex h-28 w-28 items-center justify-center rounded-2xl border border-[#f3cf8a]/30 bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_rgba(0,0,0,0.42)]"
                  >
                    <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#f3cf8a]/15" />
                    <span className="font-serif text-[44px] font-semibold tracking-tight text-[#f7e2b0]">
                      AT
                    </span>
                  </div>
                </div>

                {/* Bottom Identity & LinkedIn Footer */}
                <div>
                  <div className="space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f3cf8a]/75">
                      Crafted By
                    </p>
                    <h3 className="font-serif text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-white">
                      Augustin Thomas
                    </h3>
                    <p className="pt-0.5 text-[14px] font-medium leading-snug text-zinc-100/85">
                      M.Tech AI &amp; SE Student
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-300/65">
                      Semester 2 · CUSAT
                    </p>
                  </div>

                  <div className="mt-6 flex items-end justify-between gap-3 border-t border-white/12 pt-4">
                    <a
                      href="https://www.linkedin.com/in/iamaugustinthomas"
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerDown={(event) => event.stopPropagation()}
                      className="group min-w-0 flex-1 rounded-lg py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3cf8a]/80"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300/65 transition-colors group-hover:text-[#f5dda4]">
                        <Linkedin className="h-3 w-3" aria-hidden="true" />
                        LinkedIn
                      </span>
                      <span className="mt-1 flex items-center gap-1 text-[12.5px] font-medium tracking-[-0.005em] text-[#f7e4b6] transition-colors group-hover:text-white">
                        <span className="truncate">linkedin.com/in/iamaugustinthomas</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </a>

                    <span
                      className="reflective-card__tile text-[#f3cf8a]/75"
                      aria-hidden="true"
                    >
                      <HugeiconsIcon icon={FingerPrintIcon} size={22} strokeWidth={1.6} />
                    </span>
                  </div>
                </div>
              </div>
            </ReflectiveCard>

            <p className="text-xs tracking-wide text-slate-300/80">
              Move pointer across the card to tilt
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
