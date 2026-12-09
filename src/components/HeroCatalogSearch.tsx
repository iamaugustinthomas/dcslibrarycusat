import { useEffect, useState } from 'react';
import { AlertCircle, ArrowUpRight, Image as ImageIcon, Pencil, Search } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { SiteSettingsData } from '../types/library';
import { buildOpacSearchHref, toSafeHref, toSafeImageSrc } from '../utils/url';

interface HeroCatalogSearchProps {
  settings: SiteSettingsData;
  resourceCount: number;
  isAdmin: boolean;
  onEditHeroSettings: () => void;
  onChangeHeroImage: () => void;
}

const DEFAULT_HERO_IMAGE_PATH = '/src/assets/images/hero_dcs_library_1796274075955.jpg';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroCatalogSearch({
  settings,
  resourceCount,
  isAdmin,
  onEditHeroSettings,
  onChangeHeroImage,
}: HeroCatalogSearchProps) {
  const [query, setQuery] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [showCampusNotice, setShowCampusNotice] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const heroImageSrc =
    toSafeImageSrc(settings.heroImageUrl) || DEFAULT_HERO_IMAGE_PATH;

  useEffect(() => {
    setHeroImgError(false);
  }, [heroImageSrc]);

  const opacHref = toSafeHref(settings.opacUrl, 'http://opac.cusat.ac.in/');
  const unionOpacHref = toSafeHref(settings.unionOpacUrl, 'http://unionopac.cusat.ac.in/');
  const dcsKohaHref = toSafeHref(settings.dcsKohaUrl, 'http://172.16.65.240:8000/');
  const dcsKohaLabel = settings.dcsKohaLabel?.trim() || 'DCS Koha Students Login OPAC';
  const searchHref = buildOpacSearchHref(
    query,
    settings.opacUrl,
    settings.opacSearchTemplate
  );

  // Extract base form action for native new-tab submit on Enter without calling window.open
  const kohaActionBase = (() => {
    try {
      const templateSample = settings.opacSearchTemplate.replace('{query}', 'test');
      const parsed = new URL(templateSample);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return `${parsed.origin}${parsed.pathname}`;
      }
      return opacHref;
    } catch {
      return opacHref;
    }
  })();

  const primaryHours =
    settings.libraryInfo.hours[0]?.time ?? '09:00 AM – 05:30 PM';

  return (
    <section id="catalog" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.52, ease: EASE_OUT_EXPO }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#1E3A8A]">
                {settings.institutionName}
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onEditHeroSettings}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Hero &amp; OPAC
                </button>
              )}
            </div>

            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#0F172A] sm:text-5xl">
              {settings.heroHeading}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {settings.heroSubtitle}
            </p>

            {/* CUSAT OPAC Catalog Search Box */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="mt-8 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor="cusat-opac-query"
                  className="text-sm font-semibold text-[#0F172A]"
                >
                  CUSAT OPAC Book &amp; Catalog Search
                </label>
                <span className="font-mono text-xs text-slate-500">
                  opac.cusat.ac.in
                </span>
              </div>

              <form
                action={query.trim() ? kohaActionBase : opacHref}
                method="GET"
                target="_blank"
                rel="noopener noreferrer"
                onSubmit={() => setShowCampusNotice(true)}
                className="mt-3 flex flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="cusat-opac-query"
                    name={query.trim() ? 'q' : undefined}
                    type="search"
                    value={query}
                    onFocus={() => setShowCampusNotice(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setShowCampusNotice(true);
                    }}
                    placeholder="Type a book title, author, ISBN, or subject (e.g., Operating Systems, Cormen)..."
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-11 pr-4 text-base text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>
                <a
                  href={searchHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowCampusNotice(true)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap shrink-0"
                >
                  <span>Search CUSAT OPAC</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </form>

              <AnimatePresence initial={false}>
                {showCampusNotice && (
                  <motion.div
                    key="opac-campus-notice"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }
                    }
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <motion.p
                      role="status"
                      initial={prefersReducedMotion ? false : { y: -4, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.3, delay: 0.05, ease: EASE_OUT_EXPO }}
                      className="mt-3 flex items-center gap-2 rounded-r-md border-l-2 border-red-500/80 bg-red-50/60 px-3 py-1.5 text-xs font-medium text-red-700"
                    >
                      <AlertCircle
                        className="h-3.5 w-3.5 shrink-0 text-red-500"
                        aria-hidden="true"
                      />
                      <span>
                        OPAC and catalog search are not available outside the CUSAT campus network.
                      </span>
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 pt-4 text-sm">
                <span className="text-slate-500">Direct catalogs:</span>
                <a
                  href={opacHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowCampusNotice(true)}
                  className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                >
                  CUSAT OPAC
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={unionOpacHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowCampusNotice(true)}
                  className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                >
                  Union OPAC
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <a
                    href={dcsKohaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowCampusNotice(true)}
                    className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                  >
                    {dcsKohaLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={onEditHeroSettings}
                      title="Edit DCS Koha Students Login OPAC link"
                      aria-label="Edit DCS Koha Students Login OPAC link"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </span>
                <a
                  href="#resources"
                  className="font-medium text-slate-600 hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                >
                  Browse all {resourceCount} e-portals
                </a>
              </div>
            </motion.div>
          </motion.div>

          <motion.figure
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.58, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="flex flex-col lg:col-span-5"
          >
            <div className="group relative flex-1 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 min-h-[260px]">
              {!heroImgError ? (
                <img
                  src={heroImageSrc}
                  alt="Department of Computer Science Library Reading Hall at CUSAT"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              ) : (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] p-8 text-center text-white">
                  <p className="font-serif text-2xl font-semibold">DCS Library · CUSAT</p>
                  <p className="mt-2 text-sm text-slate-200">
                    Department of Computer Science Reading Hall
                  </p>
                </div>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={onChangeHeroImage}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#1E3A8A] hover:text-white"
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Change Hero Image
                </button>
              )}
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
              <span>
                {settings.heroImageCaption || 'DCS Reading Hall · South Kalamassery Campus'}
              </span>
              <span className="font-mono">CUSAT · Kochi</span>
            </figcaption>
          </motion.figure>
        </div>

        {/* Operational Utility Strip */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="mt-10 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-[#F8FAFC] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-slate-500">Reading Room Hours</p>
            <p className="mt-1 font-mono text-sm font-medium text-[#0F172A] tabular-nums">
              {primaryHours}
            </p>
          </div>
          <div className="px-5 py-4 sm:border-l sm:border-slate-200 lg:border-l-0">
            <p className="text-xs font-medium text-slate-500">Digital Resource Portals</p>
            <p className="mt-1 font-mono text-sm font-medium text-[#0F172A] tabular-nums">
              {resourceCount} Active Portals
            </p>
          </div>
          <div className="px-5 py-4 sm:border-t sm:border-slate-200 lg:border-t-0">
            <p className="text-xs font-medium text-slate-500">Off-Campus E-Journals</p>
            <a
              href="https://idp.cusat.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] hover:underline hover:underline-offset-4"
            >
              CUSAT IDP Sign-In
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <div className="px-5 py-4 sm:border-l sm:border-t sm:border-slate-200 lg:border-l-0 lg:border-t-0">
            <p className="text-xs font-medium text-slate-500">Location</p>
            <p className="mt-1 text-sm font-medium text-[#0F172A]">
              2nd Floor, CUSAT Computer Science Department, South Kalamassery, Ernakulam, Keralam, 682022
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
