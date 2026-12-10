import { useEffect, useState } from 'react';
import type { ResourceLinkItem } from '../types/library';
import {
  extractHostname,
  LIBRARY_SECTION_ONLY_IMAGE_URLS,
  toSafeImageSrc,
} from '../utils/url';

interface PortalVisualHeaderProps {
  resource: ResourceLinkItem;
  tall?: boolean;
}

const MOTIF_THEMES: Record<
  ResourceLinkItem['motifStyle'],
  { bg: string; stroke: string; accent: string; label: string }
> = {
  campus: {
    bg: 'from-[#0F172A] via-[#1E3A8A] to-[#172554]',
    stroke: 'rgba(255,255,255,0.14)',
    accent: 'text-blue-200',
    label: 'Institutional Gateway',
  },
  catalog: {
    bg: 'from-[#132238] via-[#1E3A5F] to-[#0F172A]',
    stroke: 'rgba(255,255,255,0.14)',
    accent: 'text-sky-200',
    label: 'Library Catalog',
  },
  repository: {
    bg: 'from-[#1B263B] via-[#273B59] to-[#0F172A]',
    stroke: 'rgba(255,255,255,0.14)',
    accent: 'text-indigo-200',
    label: 'Digital Archive',
  },
  journals: {
    bg: 'from-[#0F2942] via-[#1E3A8A] to-[#111827]',
    stroke: 'rgba(255,255,255,0.14)',
    accent: 'text-blue-100',
    label: 'Peer-Reviewed Journals',
  },
  ebooks: {
    bg: 'from-[#1E293B] via-[#334155] to-[#0F172A]',
    stroke: 'rgba(255,255,255,0.14)',
    accent: 'text-slate-200',
    label: 'Academic e-Books',
  },
  network: {
    bg: 'from-[#0F172A] via-[#1E3A5F] to-[#1E3A8A]',
    stroke: 'rgba(255,255,255,0.15)',
    accent: 'text-sky-200',
    label: 'Research Network',
  },
  legal: {
    bg: 'from-[#1C2434] via-[#2D3B55] to-[#0F172A]',
    stroke: 'rgba(255,255,255,0.14)',
    accent: 'text-slate-200',
    label: 'Legal & Statutory Index',
  },
  data: {
    bg: 'from-[#102A43] via-[#243B53] to-[#0F172A]',
    stroke: 'rgba(255,255,255,0.14)',
    accent: 'text-sky-100',
    label: 'Statistical Time Series',
  },
};

export function PortalVisualHeader({ resource, tall = false }: PortalVisualHeaderProps) {
  const candidateImageUrl = toSafeImageSrc(resource.imageUrl);
  const safeImageUrl = LIBRARY_SECTION_ONLY_IMAGE_URLS.has(candidateImageUrl)
    ? ''
    : candidateImageUrl;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [safeImageUrl]);

  const hostname = extractHostname(resource.url);
  const motif = MOTIF_THEMES[resource.motifStyle] ?? MOTIF_THEMES.campus;
  const heightClass = tall ? 'h-56 sm:h-64 lg:h-full lg:min-h-[260px]' : 'h-40';

  if (safeImageUrl && !imgFailed) {
    return (
      <div className={`relative w-full overflow-hidden bg-slate-900 ${heightClass}`}>
        <img
          src={safeImageUrl}
          alt={resource.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/25 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/95 font-serif text-xs font-semibold tracking-tight text-[#0F172A] shadow-sm">
              {resource.monogram || 'CS'}
            </span>
            {hostname && (
              <span className="truncate font-mono text-xs text-white/90">{hostname}</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${motif.bg} ${heightClass}`}
      role="img"
      aria-label={`${resource.title} institutional graphic`}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`grid-${resource.id}`}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke={motif.stroke}
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="400" height="220" fill={`url(#grid-${resource.id})`} />
        {resource.motifStyle === 'catalog' && (
          <g stroke="rgba(255,255,255,0.2)" fill="none" strokeWidth="1.2">
            <rect x="240" y="28" width="124" height="164" rx="4" />
            <line x1="258" y1="62" x2="346" y2="62" />
            <line x1="258" y1="90" x2="332" y2="90" />
            <line x1="258" y1="118" x2="346" y2="118" />
            <line x1="258" y1="146" x2="316" y2="146" />
          </g>
        )}
        {resource.motifStyle === 'network' && (
          <g stroke="rgba(255,255,255,0.22)" fill="none" strokeWidth="1.2">
            <circle cx="308" cy="76" r="24" />
            <circle cx="258" cy="144" r="14" />
            <circle cx="352" cy="148" r="16" />
            <line x1="293" y1="95" x2="267" y2="133" />
            <line x1="322" y1="96" x2="343" y2="135" />
            <line x1="272" y1="145" x2="336" y2="147" />
          </g>
        )}
        {resource.motifStyle === 'repository' && (
          <g stroke="rgba(255,255,255,0.2)" fill="none" strokeWidth="1.2">
            <rect x="248" y="34" width="22" height="148" rx="2" />
            <rect x="276" y="48" width="22" height="134" rx="2" />
            <rect x="304" y="28" width="22" height="154" rx="2" />
            <rect x="332" y="42" width="22" height="140" rx="2" />
          </g>
        )}
        {resource.motifStyle === 'data' && (
          <g stroke="rgba(255,255,255,0.22)" fill="none" strokeWidth="1.4">
            <polyline points="232,164 268,128 298,140 334,82 368,62" />
            <line x1="232" y1="176" x2="372" y2="176" />
            <circle cx="268" cy="128" r="3.5" fill="rgba(255,255,255,0.45)" />
            <circle cx="334" cy="82" r="3.5" fill="rgba(255,255,255,0.45)" />
            <circle cx="368" cy="62" r="3.5" fill="rgba(255,255,255,0.45)" />
          </g>
        )}
        {(resource.motifStyle === 'campus' ||
          resource.motifStyle === 'journals' ||
          resource.motifStyle === 'ebooks' ||
          resource.motifStyle === 'legal') && (
          <g stroke="rgba(255,255,255,0.2)" fill="none" strokeWidth="1.2">
            <circle cx="322" cy="110" r="64" />
            <circle cx="322" cy="110" r="40" />
            <line x1="258" y1="110" x2="386" y2="110" />
            <line x1="322" y1="46" x2="322" y2="174" />
          </g>
        )}
      </svg>

      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-medium ${motif.accent}`}>{motif.label}</span>
          {hostname && (
            <span className="font-mono text-xs text-white/65">{hostname}</span>
          )}
        </div>

        <div className="flex items-end justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 font-serif text-lg font-semibold text-white">
              {resource.monogram || 'CS'}
            </div>
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-medium text-white">
                {resource.title}
              </p>
              <p className="truncate text-xs text-white/75">{resource.category}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
