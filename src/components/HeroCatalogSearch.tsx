import { useEffect, useState } from 'react';
import { ArrowUpRight, Image as ImageIcon, Info, LogIn, Pencil, Search } from 'lucide-react';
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
const CAMPUS_NETWORK_NOTICE =
  'DCS Koha and OPAC catalog search are accessible only within the CUSAT campus network.';

export function HeroCatalogSearch({
  settings,
  resourceCount,
  isAdmin,
  onEditHeroSettings,
  onChangeHeroImage,
}: HeroCatalogSearchProps) {
  const [query, setQuery] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [showKohaNotice, setShowKohaNotice] = useState(false);
  const [showSearchNotice, setShowSearchNotice] = useState(false);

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
    dcsKohaHref,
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
      return dcsKohaHref;
    } catch {
      return dcsKohaHref;
    }
  })();

  const primaryHours =
    settings.libraryInfo.hours[0]?.time ?? '09:00 AM – 05:30 PM';

  const isSingleLineHeading = settings.heroHeading.trim().length <= 46;

  return (
    <section
      id="catalog"
      className="border-b border-slate-200 bg-white lg:flex lg:min-h-[min(calc(100svh-5.75rem),760px)] lg:flex-col lg:justify-center"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-6">
        <div className="relative flex flex-col items-center justify-center gap-3 border-b border-slate-200/90 pb-4 text-center">
          <h1
            className={`text-center font-serif text-[clamp(1.4rem,2.85vw,2.6rem)] font-semibold leading-[1.12] tracking-tight text-[#0F172A] ${
              isSingleLineHeading ? 'lg:whitespace-nowrap' : ''
            }`}
          >
            {settings.heroHeading}
          </h1>

          {isAdmin && (
            <button
              type="button"
              onClick={onEditHeroSettings}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] whitespace-nowrap lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Hero &amp; OPAC
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          <div className="flex flex-col justify-between lg:col-span-7">
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {settings.heroSubtitle}
            </p>

            <div className="mt-4 space-y-3">
              {/* Primary Focal Anchor: DCS Koha Students Login OPAC */}
              <div
                className="relative"
                onMouseEnter={() => setShowKohaNotice(true)}
                onMouseLeave={() => setShowKohaNotice(false)}
                onFocus={() => setShowKohaNotice(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setShowKohaNotice(false);
                  }
                }}
              >
                <a
                  href={dcsKohaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-3.5 rounded-xl bg-[#1E3A8A] px-5 py-4 text-white shadow-[0_10px_28px_-10px_rgba(30,58,138,0.45)] transition-colors duration-200 hover:bg-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
                >
                  <div className="min-w-0 flex-1 pr-6 sm:pr-0">
                    <p className="text-xs font-medium text-blue-200">
                      Primary Student Portal
                    </p>
                    <p className="mt-1 font-serif text-xl font-semibold leading-snug tracking-tight text-white sm:text-2xl">
                      {dcsKohaLabel}
                    </p>
                    <div className="mt-0.5 grid">
                      <p
                        className={`col-start-1 row-start-1 text-sm text-blue-100/90 transition-all duration-200 ease-out motion-reduce:translate-y-0 ${
                          showKohaNotice
                            ? 'pointer-events-none translate-y-1 opacity-0'
                            : 'translate-y-0 opacity-100'
                        }`}
                      >
                        Issued books, due dates, renewals, and borrowing history on campus network.
                      </p>
                      <p
                        role="status"
                        aria-live="polite"
                        className={`col-start-1 row-start-1 flex items-center gap-1.5 text-sm text-sky-100 transition-all duration-200 ease-out motion-reduce:translate-y-0 ${
                          showKohaNotice
                            ? 'translate-y-0 opacity-100'
                            : 'pointer-events-none -translate-y-1 opacity-0'
                        }`}
                      >
                        <Info className="h-3.5 w-3.5 shrink-0 text-sky-200" aria-hidden="true" />
                        <span>Accessible only within the CUSAT campus network.</span>
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-sm transition-transform duration-150 group-hover:translate-x-0.5 whitespace-nowrap sm:self-center">
                    <LogIn className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
                    <span>Open Student Login</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  </span>
                </a>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={onEditHeroSettings}
                    title="Edit DCS Koha Students Login OPAC link"
                    aria-label="Edit DCS Koha Students Login OPAC link"
                    className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/15 text-white transition-colors hover:bg-white hover:text-[#1E3A8A]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Secondary Action: DCS Koha Book & Catalog Search */}
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:p-4">
                <label
                  htmlFor="dcs-koha-query"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  Quick Book &amp; Catalog Search
                </label>

                <form
                  action={query.trim() ? kohaActionBase : dcsKohaHref}
                  method="GET"
                  target="_blank"
                  rel="noopener noreferrer"
                  onSubmit={() => setShowSearchNotice(true)}
                  className="mt-2 flex flex-col gap-2 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="dcs-koha-query"
                      name={query.trim() ? 'q' : undefined}
                      type="search"
                      value={query}
                      onFocus={() => setShowSearchNotice(true)}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setShowSearchNotice(true);
                      }}
                      placeholder="Search title, author, ISBN, or subject (e.g., Operating Systems, Cormen)..."
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <a
                    href={searchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowSearchNotice(true)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white whitespace-nowrap shrink-0"
                  >
                    <span>Search Catalog</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </form>

                <p
                  role="status"
                  aria-live="polite"
                  aria-hidden={!showSearchNotice}
                  className={`mt-2 flex items-center gap-1.5 text-xs text-slate-500 transition-all duration-200 ease-out motion-reduce:translate-y-0 ${
                    showSearchNotice
                      ? 'translate-y-0 opacity-100'
                      : 'pointer-events-none -translate-y-0.5 opacity-0 select-none'
                  }`}
                >
                  <Info
                    className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]/70"
                    aria-hidden="true"
                  />
                  <span>{CAMPUS_NETWORK_NOTICE}</span>
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-slate-200 pt-2.5 text-xs sm:text-sm">
                  <span className="text-slate-500">Other catalogs:</span>
                  <a
                    href={opacHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowSearchNotice(true)}
                    className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                  >
                    CUSAT OPAC
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={unionOpacHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowSearchNotice(true)}
                    className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                  >
                    Union OPAC
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="#resources"
                    className="font-medium text-slate-600 hover:text-[#0F172A] hover:underline hover:underline-offset-4 whitespace-nowrap"
                  >
                    Browse all {resourceCount} e-portals
                  </a>
                </div>
              </div>
            </div>
          </div>

          <figure className="flex flex-col lg:col-span-5">
            <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:aspect-auto lg:min-h-[320px] lg:flex-1">
              {!heroImgError ? (
                <div className="h-full w-full origin-right scale-[1.08] lg:absolute lg:inset-0">
                  <img
                    src={heroImageSrc}
                    alt="Department of Computer Science Library Reading Hall at CUSAT"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover object-right transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                </div>
              ) : (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] p-8 text-center text-white lg:absolute lg:inset-0">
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
            <figcaption className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>
                {settings.heroImageCaption || 'DCS Reading Hall · South Kalamassery Campus'}
              </span>
              <span className="font-mono">CUSAT · Kochi</span>
            </figcaption>
          </figure>
        </div>

        {/* Operational Utility Strip */}
        <div className="mt-5 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-[#F8FAFC] sm:grid-cols-2 sm:divide-y-0 lg:mt-6 lg:grid-cols-12 lg:divide-x">
          <div className="px-4 py-3 lg:col-span-3">
            <p className="text-xs font-medium text-slate-500">Reading Room Hours</p>
            <p className="mt-0.5 font-mono text-sm font-medium text-[#0F172A] tabular-nums">
              {primaryHours}
            </p>
          </div>
          <div className="px-4 py-3 sm:border-l sm:border-slate-200 lg:col-span-2 lg:border-l-0">
            <p className="text-xs font-medium text-slate-500">Digital Resource Portals</p>
            <p className="mt-0.5 font-mono text-sm font-medium text-[#0F172A] tabular-nums">
              {resourceCount} Active Portals
            </p>
          </div>
          <div className="px-4 py-3 sm:border-t sm:border-slate-200 lg:col-span-3 lg:border-t-0">
            <p className="text-xs font-medium text-slate-500">Off-Campus E-Journals</p>
            <a
              href="https://idp.cusat.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] hover:underline hover:underline-offset-4 whitespace-nowrap"
            >
              CUSAT IDP Sign-In
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <div className="px-4 py-3 sm:border-l sm:border-t sm:border-slate-200 lg:col-span-4 lg:border-l-0 lg:border-t-0">
            <p className="text-xs font-medium text-slate-500">Location</p>
            <p className="mt-0.5 text-xs font-medium leading-snug text-[#0F172A]">
              2nd Floor, CUSAT Computer Science Department, South Kalamassery, Ernakulam, Keralam, 682022
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
