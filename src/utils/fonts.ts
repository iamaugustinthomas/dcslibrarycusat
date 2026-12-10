import type { BodyFontKey, HeadingFontKey, TypographyConfig } from '../types/library';

export type FontSourceGroup = 'web' | 'system';

export interface FontOption<T extends string> {
  key: T;
  label: string;
  styleNote: string;
  stack: string;
  group: FontSourceGroup;
}

export const HEADING_FONT_OPTIONS: Array<FontOption<HeadingFontKey>> = [
  {
    key: 'Fraunces',
    label: 'Fraunces',
    styleNote: 'Editorial Academic Serif (Default)',
    stack: '"Fraunces", Georgia, "Times New Roman", serif',
    group: 'web',
  },
  {
    key: 'Playfair Display',
    label: 'Playfair Display',
    styleNote: 'Classic Institutional Serif',
    stack: '"Playfair Display", Georgia, "Times New Roman", serif',
    group: 'web',
  },
  {
    key: 'Lora',
    label: 'Lora',
    styleNote: 'Scholarly Book Serif',
    stack: '"Lora", Georgia, "Times New Roman", serif',
    group: 'web',
  },
  {
    key: 'Cormorant Garamond',
    label: 'Cormorant Garamond',
    styleNote: 'Archival High-Contrast Serif',
    stack: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
    group: 'web',
  },
  {
    key: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans',
    styleNote: 'Clean Modern Academic Sans',
    stack: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    group: 'web',
  },
  {
    key: 'Bricolage Grotesque',
    label: 'Bricolage Grotesque',
    styleNote: 'Contemporary Computing Sans',
    stack: '"Bricolage Grotesque", system-ui, -apple-system, sans-serif',
    group: 'web',
  },
  {
    key: 'System UI',
    label: 'System UI (SF Pro / Segoe UI)',
    styleNote: 'Native OS Display Sans · Instant Load',
    stack: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    group: 'system',
  },
  {
    key: 'System Serif',
    label: 'System Serif (New York / Iowan)',
    styleNote: 'Premium Native Editorial Serif',
    stack: 'ui-serif, "New York", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif',
    group: 'system',
  },
  {
    key: 'System Transitional',
    label: 'Book System Serif (Charter / Cambria)',
    styleNote: 'Scholarly Native Book Serif',
    stack: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif',
    group: 'system',
  },
  {
    key: 'System Didone',
    label: 'Didone Display (Didot / Bodoni)',
    styleNote: 'High-Contrast Architectural System Serif',
    stack: 'Didot, "Bodoni MT", "Noto Serif Display", "URW Palladio L", P052, Sylfaen, Georgia, serif',
    group: 'system',
  },
  {
    key: 'System Neo-Grotesque',
    label: 'Neo-Grotesque (Helvetica Neue / Avenir)',
    styleNote: 'Swiss Institutional System Sans',
    stack: '"Helvetica Neue", "Avenir Next", Avenir, "Nimbus Sans", Arial, sans-serif',
    group: 'system',
  },
];

export const BODY_FONT_OPTIONS: Array<FontOption<BodyFontKey>> = [
  {
    key: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans',
    styleNote: 'Clean High-Legibility Sans (Default)',
    stack: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    group: 'web',
  },
  {
    key: 'DM Sans',
    label: 'DM Sans',
    styleNote: 'Crisp Geometric Sans',
    stack: '"DM Sans", system-ui, -apple-system, sans-serif',
    group: 'web',
  },
  {
    key: 'Manrope',
    label: 'Manrope',
    styleNote: 'Balanced Institutional Sans',
    stack: '"Manrope", system-ui, -apple-system, sans-serif',
    group: 'web',
  },
  {
    key: 'Public Sans',
    label: 'Public Sans',
    styleNote: 'Accessible Academic Sans',
    stack: '"Public Sans", system-ui, -apple-system, sans-serif',
    group: 'web',
  },
  {
    key: 'Source Serif 4',
    label: 'Source Serif 4',
    styleNote: 'Readable Book Serif',
    stack: '"Source Serif 4", Georgia, "Times New Roman", serif',
    group: 'web',
  },
  {
    key: 'System UI',
    label: 'System UI (SF Pro / Segoe UI)',
    styleNote: 'Native OS Interface Sans · Instant Load',
    stack: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    group: 'system',
  },
  {
    key: 'System Humanist',
    label: 'Humanist System Sans (Seravek / Calibri)',
    styleNote: 'Warm High-Legibility System Sans',
    stack: 'Seravek, "Gill Sans Nova", Ubuntu, Calibri, "DejaVu Sans", system-ui, sans-serif',
    group: 'system',
  },
  {
    key: 'System Neo-Grotesque',
    label: 'Neo-Grotesque (Helvetica Neue / Arial)',
    styleNote: 'Crisp Swiss System Sans',
    stack: '"Helvetica Neue", "Nimbus Sans", Arial, system-ui, sans-serif',
    group: 'system',
  },
  {
    key: 'System Serif',
    label: 'System Serif (New York / Georgia)',
    styleNote: 'Classic Native Serif Reading Text',
    stack: 'ui-serif, "New York", "Iowan Old Style", Georgia, "Times New Roman", serif',
    group: 'system',
  },
  {
    key: 'System Transitional',
    label: 'Book System Serif (Charter / Cambria)',
    styleNote: 'Long-Form Academic System Serif',
    stack: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif',
    group: 'system',
  },
];

export const CURATED_FONT_PAIRINGS: Array<{
  name: string;
  description: string;
  headingFont: HeadingFontKey;
  bodyFont: BodyFontKey;
  sourceLabel: string;
}> = [
  {
    name: 'CUSAT Classic Academic',
    description: 'Editorial serif headings paired with crisp modern sans prose.',
    headingFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    sourceLabel: 'Web Fonts',
  },
  {
    name: 'Archival Monograph',
    description: 'Timeless serif hierarchy inspired by scholarly journals.',
    headingFont: 'Playfair Display',
    bodyFont: 'Source Serif 4',
    sourceLabel: 'Web Fonts',
  },
  {
    name: 'Modern Computing',
    description: 'Clean technical display face with geometric readable body text.',
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'DM Sans',
    sourceLabel: 'Web Fonts',
  },
  {
    name: 'Minimalist Library',
    description: 'High-clarity sans-serif typography throughout for effortless scanning.',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Manrope',
    sourceLabel: 'Web Fonts',
  },
  {
    name: 'Native OS Premium',
    description: 'Apple SF Pro & Windows Segoe UI system stack with zero font download.',
    headingFont: 'System UI',
    bodyFont: 'System UI',
    sourceLabel: 'System Fonts',
  },
  {
    name: 'Editorial Native Serif',
    description: 'Apple New York / Iowan Old Style headings paired with crisp System UI text.',
    headingFont: 'System Serif',
    bodyFont: 'System UI',
    sourceLabel: 'System Fonts',
  },
  {
    name: 'Swiss System Institutional',
    description: 'Helvetica Neue / Avenir headings with warm humanist system body copy.',
    headingFont: 'System Neo-Grotesque',
    bodyFont: 'System Humanist',
    sourceLabel: 'System Fonts',
  },
  {
    name: 'Classic Native Monograph',
    description: 'Charter & Cambria book-serif hierarchy with zero external latency.',
    headingFont: 'System Transitional',
    bodyFont: 'System Transitional',
    sourceLabel: 'System Fonts',
  },
];

export function getHeadingFontStack(key: HeadingFontKey | undefined): string {
  const found = HEADING_FONT_OPTIONS.find((item) => item.key === key);
  return found?.stack ?? HEADING_FONT_OPTIONS[0].stack;
}

export function getBodyFontStack(key: BodyFontKey | undefined): string {
  const found = BODY_FONT_OPTIONS.find((item) => item.key === key);
  return found?.stack ?? BODY_FONT_OPTIONS[0].stack;
}

const TYPOGRAPHY_CACHE_KEY = 'dcs_library_typography_v1';

export function applyTypography(typography: TypographyConfig | undefined): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--app-font-serif', getHeadingFontStack(typography?.headingFont));
  root.style.setProperty('--app-font-sans', getBodyFontStack(typography?.bodyFont));
  if (typography) {
    try {
      window.localStorage.setItem(TYPOGRAPHY_CACHE_KEY, JSON.stringify(typography));
    } catch {
      // Ignore storage errors in private contexts
    }
  }
}

export function restoreCachedTypography(): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(TYPOGRAPHY_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<TypographyConfig>;
    if (parsed && (parsed.headingFont || parsed.bodyFont)) {
      const root = document.documentElement;
      if (parsed.headingFont) {
        root.style.setProperty('--app-font-serif', getHeadingFontStack(parsed.headingFont));
      }
      if (parsed.bodyFont) {
        root.style.setProperty('--app-font-sans', getBodyFontStack(parsed.bodyFont));
      }
    }
  } catch {
    // Ignore invalid cache
  }
}
