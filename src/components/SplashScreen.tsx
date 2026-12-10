import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface SplashScreenProps {
  visible: boolean;
  readyToDismiss: boolean;
  onDismiss: () => void;
}

type SplashFontMode = 'pending' | 'web' | 'fallback';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPLASH_SERIF_QUERY = '600 30px "Fraunces"';
const SPLASH_MONO_QUERY = '400 11px "JetBrains Mono"';

function areSplashFontsLoaded(): boolean {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return false;
  }
  try {
    return (
      document.fonts.check(SPLASH_SERIF_QUERY, 'DCS Library') &&
      document.fonts.check(SPLASH_MONO_QUERY, 'CUSAT')
    );
  } catch {
    return false;
  }
}

export function SplashScreen({
  visible,
  readyToDismiss,
  onDismiss,
}: SplashScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const [fontMode, setFontMode] = useState<SplashFontMode>(() =>
    areSplashFontsLoaded() ? 'web' : 'pending'
  );

  useEffect(() => {
    if (fontMode !== 'pending') return;

    if (typeof document === 'undefined' || !('fonts' in document)) {
      setFontMode('fallback');
      return;
    }

    let settled = false;
    const settle = (mode: 'web' | 'fallback') => {
      if (settled) return;
      settled = true;
      setFontMode(mode);
    };

    const timeoutId = window.setTimeout(() => {
      settle(areSplashFontsLoaded() ? 'web' : 'fallback');
    }, 420);

    Promise.all([
      document.fonts.load(SPLASH_SERIF_QUERY, 'DCS Library'),
      document.fonts.load(SPLASH_MONO_QUERY, 'CUSAT'),
    ])
      .then(() => {
        window.clearTimeout(timeoutId);
        settle(areSplashFontsLoaded() ? 'web' : 'fallback');
      })
      .catch(() => {
        window.clearTimeout(timeoutId);
        settle('fallback');
      });

    return () => {
      settled = true;
      window.clearTimeout(timeoutId);
    };
  }, [fontMode]);

  const fontsReady = fontMode !== 'pending';
  const serifClass = fontMode === 'web' ? 'splash-serif-web' : 'splash-serif-fallback';
  const monoClass = fontMode === 'web' ? 'splash-mono-web' : 'splash-mono-fallback';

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
          {fontsReady && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
              className="flex flex-col items-center"
            >
              <div className="overflow-hidden py-0.5">
                <motion.h1
                  initial={prefersReducedMotion ? false : { y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
                  className={`${serifClass} text-2xl font-semibold leading-tight tracking-tight text-[#0F172A] sm:text-3xl`}
                >
                  DCS Library
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.38, delay: 0.1, ease: EASE_OUT_EXPO }}
                className={`${monoClass} mt-1.5 text-[11px] tracking-[0.26em] text-slate-400 uppercase`}
              >
                CUSAT
              </motion.p>

              <div className="mt-6 h-px w-20 overflow-hidden bg-slate-200/90">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: readyToDismiss ? 1 : 0.72 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.18 : readyToDismiss ? 0.42 : 0.85,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="h-full w-full origin-left bg-[#1E3A8A]"
                />
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
