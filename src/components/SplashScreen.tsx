import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface SplashScreenProps {
  visible: boolean;
  readyToDismiss: boolean;
  onDismiss: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SplashScreen({
  visible,
  readyToDismiss,
  onDismiss,
}: SplashScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="dcs-library-splash"
          role="status"
          aria-live="polite"
          aria-label="Loading Department of Computer Science Library, CUSAT"
          onClick={readyToDismiss ? onDismiss : undefined}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: prefersReducedMotion ? 0.2 : 0.38,
              ease: EASE_OUT_EXPO,
            },
          }}
          className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#F8FAFC] px-6 text-center ${
            readyToDismiss ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="flex flex-col items-center"
          >
            <div className="overflow-hidden">
              <motion.h1
                initial={prefersReducedMotion ? false : { y: '100%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="font-serif text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl"
              >
                DCS Library
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT_EXPO }}
              className="mt-1.5 font-mono text-[11px] tracking-[0.26em] text-slate-400 uppercase"
            >
              CUSAT
            </motion.p>

            <div className="mt-6 h-px w-20 overflow-hidden bg-slate-200">
              <motion.div
                initial={{ x: '-100%' }}
                animate={
                  prefersReducedMotion
                    ? { x: '0%' }
                    : readyToDismiss
                      ? { x: '0%' }
                      : { x: ['-100%', '100%'] }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.18 }
                    : readyToDismiss
                      ? { duration: 0.35, ease: EASE_OUT_EXPO }
                      : { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
                }
                className="h-full w-full bg-[#0F172A]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
