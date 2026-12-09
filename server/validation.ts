const ALLOWED_CATEGORIES = new Set([
  'CUSAT Portals',
  'E-Journals & Databases',
  'Theses & Repositories',
  'E-Books & Research',
]);

const ALLOWED_MOTIFS = new Set([
  'campus',
  'catalog',
  'repository',
  'journals',
  'ebooks',
  'network',
  'legal',
  'data',
]);

export function assertPlainString(
  value: unknown,
  fieldName: string,
  options: { required?: boolean; maxLength?: number } = {}
): string {
  const { required = false, maxLength = 2000 } = options;
  if (value === undefined || value === null) {
    if (required) {
      throw new Error(`${fieldName} is required.`);
    }
    return '';
  }
  if (typeof value !== 'string') {
    throw new Error(`${fieldName} must be a valid text string.`);
  }
  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    throw new Error(`${fieldName} cannot be empty.`);
  }
  if (trimmed.length > maxLength) {
    throw new Error(`${fieldName} exceeds maximum length of ${maxLength} characters.`);
  }
  return trimmed;
}

export function assertSafeUrl(
  value: unknown,
  fieldName: string,
  options: { required?: boolean; allowLocalAsset?: boolean } = {}
): string {
  const { required = false, allowLocalAsset = false } = options;
  const raw = assertPlainString(value, fieldName, { required, maxLength: 1000 });
  if (!raw) return '';

  if (allowLocalAsset) {
    if (raw.startsWith('/src/assets/images/') && !raw.includes('..')) {
      return raw;
    }
    if (/^\/(?:api\/)?uploads\/[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(raw)) {
      return raw;
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`${fieldName} must be a valid http:// or https:// URL.`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`${fieldName} must start with http:// or https://.`);
  }
  return parsed.toString();
}

export function assertCategory(value: unknown): string {
  const cat = assertPlainString(value, 'Category', { required: true, maxLength: 60 });
  if (!ALLOWED_CATEGORIES.has(cat)) {
    throw new Error('Invalid resource category.');
  }
  return cat;
}

export function assertMotifStyle(value: unknown): string {
  if (typeof value !== 'string' || !ALLOWED_MOTIFS.has(value)) {
    return 'campus';
  }
  return value;
}

export function assertBoolean(value: unknown, defaultValue = false): boolean {
  if (typeof value === 'boolean') return value;
  return defaultValue;
}

export function assertPositiveInt(
  value: unknown,
  fieldName: string,
  min = 0,
  max = 10000
): number {
  const num = Number(value);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < min || num > max) {
    throw new Error(`${fieldName} must be a whole number between ${min} and ${max}.`);
  }
  return num;
}

const ALLOWED_HEADING_FONTS = new Set([
  'Fraunces',
  'Playfair Display',
  'Lora',
  'Cormorant Garamond',
  'Plus Jakarta Sans',
  'Bricolage Grotesque',
  'System UI',
  'System Serif',
  'System Transitional',
  'System Didone',
  'System Neo-Grotesque',
]);

const ALLOWED_BODY_FONTS = new Set([
  'Plus Jakarta Sans',
  'DM Sans',
  'Manrope',
  'Public Sans',
  'Source Serif 4',
  'System UI',
  'System Humanist',
  'System Neo-Grotesque',
  'System Serif',
  'System Transitional',
]);

export function assertHeadingFont(value: unknown): string {
  if (typeof value === 'string' && ALLOWED_HEADING_FONTS.has(value.trim())) {
    return value.trim();
  }
  return 'Fraunces';
}

export function assertBodyFont(value: unknown): string {
  if (typeof value === 'string' && ALLOWED_BODY_FONTS.has(value.trim())) {
    return value.trim();
  }
  return 'Plus Jakarta Sans';
}

export function deriveMonogram(title: string): string {
  const words = title
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
