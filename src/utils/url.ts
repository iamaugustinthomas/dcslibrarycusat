export const HERO_ONLY_IMAGE_URL =
  '/src/assets/images/hero_dcs_library_1796274075955.jpg';

export const WELCOME_ONLY_IMAGE_URL =
  '/src/assets/images/dcs_welcome_reading_1796359494137.jpg';

export const LIBRARY_SECTION_ONLY_IMAGE_URLS = new Set<string>([
  HERO_ONLY_IMAGE_URL,
  WELCOME_ONLY_IMAGE_URL,
]);

export const IMAGE_GALLERY_PRESETS = [
  {
    label: 'DCS Library Reading Hall',
    url: HERO_ONLY_IMAGE_URL,
  },
  {
    label: 'CUSAT University Library Building',
    url: '/src/assets/images/cusat_university_library_1796359492929.jpg',
  },
  {
    label: 'DCS Library Study Room',
    url: WELCOME_ONLY_IMAGE_URL,
  },
  {
    label: 'CUSAT Central Library Pavilion',
    url: '/src/assets/images/portal_cusat_campus_1796274076825.jpg',
  },
  {
    label: 'OPAC Catalog Workstation',
    url: '/src/assets/images/portal_opac_catalog_1796274075022.jpg',
  },
  {
    label: 'Theses & Digital Repository',
    url: '/src/assets/images/portal_digital_repository_1796274074532.jpg',
  },
  {
    label: 'E-Journals & Research Desk',
    url: '/src/assets/images/portal_ejournals_research_1796274076259.jpg',
  },
  {
    label: 'Academic e-Books & Tablet',
    url: '/src/assets/images/portal_academic_ebooks_1796274076416.jpg',
  },
] as const;

export const PORTAL_IMAGE_PRESETS = IMAGE_GALLERY_PRESETS.filter(
  (preset) => !LIBRARY_SECTION_ONLY_IMAGE_URLS.has(preset.url)
);

export const BOOK_COVER_PRESETS = [
  {
    label: 'AI Prism Edition',
    url: '/src/assets/images/book_ai_modern_1796793015572.jpg',
  },
  {
    label: 'Distributed Systems',
    url: '/src/assets/images/book_data_systems_1796793014772.jpg',
  },
  {
    label: 'Deep Learning Optics',
    url: '/src/assets/images/book_deep_learning_1796793017150.jpg',
  },
  {
    label: 'Cybersecurity Torus',
    url: '/src/assets/images/book_cybersecurity_1796793016459.jpg',
  },
  {
    label: 'Algorithms Monograph',
    url: '/src/assets/images/book_algorithms_1796793017926.jpg',
  },
] as const;

export function toSafeHref(rawUrl: string | undefined | null, fallback = '#'): string {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function toSafeImageSrc(rawUrl: string | undefined | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/') && !trimmed.includes('..')) {
    return trimmed;
  }
  if (/^\/(?:api\/)?uploads\/[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function extractHostname(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const cleanHost = parsed.hostname.replace(/^www\./, '');
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(cleanHost)) {
      return '';
    }
    return cleanHost;
  } catch {
    return '';
  }
}

export function buildOpacSearchHref(
  query: string,
  opacUrl: string,
  opacSearchTemplate: string
): string {
  const cleanQuery = query.trim();
  const safeFallback = toSafeHref(opacUrl, 'http://172.16.65.240:8000/');
  if (!cleanQuery) {
    return safeFallback;
  }
  const encoded = encodeURIComponent(cleanQuery);
  const candidate = opacSearchTemplate.includes('{query}')
    ? opacSearchTemplate.replace('{query}', encoded)
    : `${opacSearchTemplate}${encoded}`;
  return toSafeHref(candidate, safeFallback);
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
