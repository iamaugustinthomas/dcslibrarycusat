import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import {
  BUILTIN_IMAGE_PRESETS,
  DCS_KOHA_DEFAULT_RESOURCE,
  DEFAULT_ARCHIVES,
  DEFAULT_NEW_BOOKS,
  DEFAULT_NOTICES,
  DEFAULT_RESOURCES,
  DEFAULT_SITE_SETTINGS,
} from './server/defaultData.ts';
import {
  AdminUserModel,
  DepartmentArchiveModel,
  NewBookModel,
  NoticeModel,
  ResourceLinkModel,
  SiteSettingsModel,
  UploadedImageModel,
} from './server/models.ts';
import { seedDatabaseIfEmpty } from './server/seed.ts';
import {
  assertBodyFont,
  assertBoolean,
  assertCategory,
  assertHeadingFont,
  assertMotifStyle,
  assertPlainString,
  assertPositiveInt,
  assertSafeUrl,
  deriveMonogram,
} from './server/validation.ts';
import type {
  BodyFontKey,
  DepartmentArchiveItem,
  HeadingFontKey,
  NewBookItem,
  NoticeItem,
  ResourceCategory,
  ResourceLinkItem,
  SiteSettingsData,
} from './src/types/library.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

// Ephemeral in-memory signing secret if JWT_SECRET is not provided via environment
const JWT_SIGNING_SECRET =
  process.env.JWT_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface AdminJwtPayload {
  sub: string;
  role: 'admin';
}

interface AuthedRequest extends Request {
  adminUser?: string;
}

interface LocalStore {
  settings: SiteSettingsData;
  resources: ResourceLinkItem[];
  notices: NoticeItem[];
  archives: DepartmentArchiveItem[];
  books: NewBookItem[];
  admin: { username: string; passwordHash: string } | null;
}

const isVercelRuntime = Boolean(process.env.VERCEL);
const DATA_DIR = isVercelRuntime
  ? '/tmp/dcs-library-data'
  : path.resolve(__dirname, 'data');
const LOCAL_STORE_PATH = path.resolve(DATA_DIR, 'library-store.json');

let useMongoDb = false;
let dbInitPromise: Promise<void> | null = null;

function createDefaultLocalStore(): LocalStore {
  return {
    settings: structuredClone(DEFAULT_SITE_SETTINGS),
    resources: DEFAULT_RESOURCES.map((item, idx) => ({
      ...item,
      id: `res-${idx + 1}`,
    })),
    notices: DEFAULT_NOTICES.map((item, idx) => ({
      ...item,
      id: `notice-${idx + 1}`,
    })),
    archives: DEFAULT_ARCHIVES.map((item, idx) => ({
      ...item,
      id: `arch-${idx + 1}`,
    })),
    books: DEFAULT_NEW_BOOKS.map((item, idx) => ({
      ...item,
      id: `book-${idx + 1}`,
    })),
    admin: null,
  };
}

function loadLocalStore(): LocalStore {
  const defaults = createDefaultLocalStore();
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) {
      return defaults;
    }
    const raw = fs.readFileSync(LOCAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      settings: parsed.settings
        ? {
            ...defaults.settings,
            ...parsed.settings,
            welcomeSection: parsed.settings.welcomeSection ?? defaults.settings.welcomeSection,
            typography: parsed.settings.typography ?? defaults.settings.typography,
            announcement: parsed.settings.announcement ?? defaults.settings.announcement,
            libraryInfo: parsed.settings.libraryInfo ?? defaults.settings.libraryInfo,
          }
        : defaults.settings,
      resources: Array.isArray(parsed.resources) ? parsed.resources : defaults.resources,
      notices: Array.isArray(parsed.notices) ? parsed.notices : defaults.notices,
      archives: Array.isArray(parsed.archives) ? parsed.archives : defaults.archives,
      books: Array.isArray(parsed.books) ? parsed.books : defaults.books,
      admin: parsed.admin ?? null,
    };
  } catch {
    return defaults;
  }
}

const localStore: LocalStore = loadLocalStore();

function saveLocalStore(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(localStore, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.warn(
      'Unable to persist local store file:',
      err instanceof Error ? err.message : 'Unknown error'
    );
  }
}

function getEnvAdminOverride(): { username: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const username = (process.env.ADMIN_USERNAME?.trim() || 'admin').toLowerCase();
  return { username, password };
}

function timingSafeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function issueAdminToken(username: string): string {
  return jwt.sign({ sub: username, role: 'admin' } satisfies AdminJwtPayload, JWT_SIGNING_SECRET, {
    expiresIn: '8h',
  });
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

function verifyBearerToken(token: string): AdminJwtPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SIGNING_SECRET);
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      'sub' in decoded &&
      'role' in decoded &&
      decoded.role === 'admin' &&
      typeof decoded.sub === 'string'
    ) {
      return { sub: decoded.sub, role: 'admin' };
    }
    return null;
  } catch {
    return null;
  }
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Admin sign-in is required to make changes.' });
    return;
  }
  const payload = verifyBearerToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  req.adminUser = payload.sub;
  next();
}

function mapMongoResource(doc: Record<string, unknown>): ResourceLinkItem {
  return {
    id: String(doc._id),
    title: String(doc.title ?? ''),
    description: String(doc.description ?? ''),
    url: String(doc.url ?? ''),
    imageUrl: String(doc.imageUrl ?? ''),
    category: (doc.category as ResourceCategory) || 'CUSAT Portals',
    featured: Boolean(doc.featured),
    order: Number(doc.order ?? 0),
    monogram: String(doc.monogram ?? 'CS'),
    motifStyle: (doc.motifStyle as ResourceLinkItem['motifStyle']) || 'campus',
  };
}

function mapMongoNotice(doc: Record<string, unknown>): NoticeItem {
  return {
    id: String(doc._id),
    title: String(doc.title ?? ''),
    content: String(doc.content ?? ''),
    date: String(doc.date ?? ''),
    pinned: Boolean(doc.pinned),
    category: String(doc.category ?? 'General'),
  };
}

function mapMongoArchive(doc: Record<string, unknown>): DepartmentArchiveItem {
  return {
    id: String(doc._id),
    title: String(doc.title ?? ''),
    description: String(doc.description ?? ''),
    url: String(doc.url ?? ''),
    category: String(doc.category ?? 'Archive'),
    updatedLabel: String(doc.updatedLabel ?? ''),
    order: Number(doc.order ?? 0),
  };
}

function mapMongoBook(doc: Record<string, unknown>): NewBookItem {
  return {
    id: String(doc._id),
    title: String(doc.title ?? ''),
    author: String(doc.author ?? ''),
    category: String(doc.category ?? 'Computer Science'),
    edition: String(doc.edition ?? ''),
    callNumber: String(doc.callNumber ?? ''),
    addedDate: String(doc.addedDate ?? ''),
    summary: String(doc.summary ?? ''),
    coverImageUrl: String(doc.coverImageUrl ?? ''),
    catalogUrl: String(doc.catalogUrl ?? ''),
    order: Number(doc.order ?? 0),
  };
}

async function getStoredAdmin(): Promise<{ username: string; passwordHash: string } | null> {
  if (useMongoDb) {
    const doc = await AdminUserModel.findOne({}).lean<{ username: string; passwordHash: string }>();
    return doc ? { username: doc.username, passwordHash: doc.passwordHash } : null;
  }
  return localStore.admin;
}

function getFallbackPortalImageForMotif(motifStyle?: string): string {
  switch (motifStyle) {
    case 'repository':
      return BUILTIN_IMAGE_PRESETS.digitalRepository;
    case 'catalog':
      return BUILTIN_IMAGE_PRESETS.opacCatalog;
    case 'journals':
      return BUILTIN_IMAGE_PRESETS.ejournalsResearch;
    case 'ebooks':
      return BUILTIN_IMAGE_PRESETS.academicEbooks;
    case 'data':
      return '';
    default:
      return BUILTIN_IMAGE_PRESETS.cusatCampus;
  }
}

async function migrateSharedDefaultImages(): Promise<void> {
  const oldSharedUrl = BUILTIN_IMAGE_PRESETS.cusatCampus;
  const welcomeOnlyUrl = BUILTIN_IMAGE_PRESETS.welcomeReading;
  const disallowedPortalUrls = [
    BUILTIN_IMAGE_PRESETS.welcomeReading,
    BUILTIN_IMAGE_PRESETS.heroLibrary,
  ];

  if (useMongoDb) {
    await SiteSettingsModel.updateOne(
      { singletonKey: 'main', 'welcomeSection.imageUrl': oldSharedUrl },
      { $set: { 'welcomeSection.imageUrl': welcomeOnlyUrl } }
    );
    await ResourceLinkModel.updateOne(
      { title: 'CUSAT University Library', imageUrl: oldSharedUrl },
      { $set: { imageUrl: BUILTIN_IMAGE_PRESETS.universityLibrary } }
    );

    const portalsWithSectionPhoto = await ResourceLinkModel.find({
      imageUrl: { $in: disallowedPortalUrls },
    }).lean<Array<{ _id: unknown; motifStyle?: string }>>();

    for (const portal of portalsWithSectionPhoto) {
      await ResourceLinkModel.updateOne(
        { _id: portal._id },
        { $set: { imageUrl: getFallbackPortalImageForMotif(portal.motifStyle) } }
      );
    }
    return;
  }

  let changed = false;
  if (localStore.settings.welcomeSection.imageUrl === oldSharedUrl) {
    localStore.settings.welcomeSection.imageUrl = welcomeOnlyUrl;
    changed = true;
  }
  const uniResource = localStore.resources.find((r) => r.title === 'CUSAT University Library');
  if (uniResource && uniResource.imageUrl === oldSharedUrl) {
    uniResource.imageUrl = BUILTIN_IMAGE_PRESETS.universityLibrary;
    changed = true;
  }
  for (const res of localStore.resources) {
    if (disallowedPortalUrls.includes(res.imageUrl as (typeof disallowedPortalUrls)[number])) {
      res.imageUrl = getFallbackPortalImageForMotif(res.motifStyle);
      changed = true;
    }
  }
  if (changed) {
    saveLocalStore();
  }
}

async function ensureDcsKohaResource(): Promise<void> {
  const kohaUrlPattern = /^http:\/\/172\.16\.65\.240:8000\/?$/i;

  if (useMongoDb) {
    const existing = await ResourceLinkModel.findOne({ url: kohaUrlPattern }).lean();
    if (!existing) {
      await ResourceLinkModel.create(DCS_KOHA_DEFAULT_RESOURCE);
    }
    return;
  }

  const hasKoha = localStore.resources.some((r) => kohaUrlPattern.test(r.url.trim()));
  if (!hasKoha) {
    localStore.resources.push({
      ...DCS_KOHA_DEFAULT_RESOURCE,
      id: `res-koha-dcs`,
    });
    saveLocalStore();
  }
}

async function migrateDefaultOpacSearchToDcsKoha(): Promise<void> {
  const legacyOpacSearchPattern =
    /^https?:\/\/opac\.cusat\.ac\.in\/cgi-bin\/koha\/opac-search\.pl\?q=\{query\}$/i;

  const buildDcsKohaSearchTemplate = (dcsKohaUrl?: string): string => {
    try {
      const parsed = new URL((dcsKohaUrl || '').trim());
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return `${parsed.origin}/cgi-bin/koha/opac-search.pl?q={query}`;
      }
    } catch {
      // Fall back to default DCS Koha search template
    }
    return DEFAULT_SITE_SETTINGS.opacSearchTemplate;
  };

  if (useMongoDb) {
    const settingsDoc = await SiteSettingsModel.findOne({ singletonKey: 'main' }).lean<{
      opacSearchTemplate?: string;
      dcsKohaUrl?: string;
    }>();
    if (
      settingsDoc &&
      typeof settingsDoc.opacSearchTemplate === 'string' &&
      legacyOpacSearchPattern.test(settingsDoc.opacSearchTemplate.trim())
    ) {
      await SiteSettingsModel.updateOne(
        { singletonKey: 'main' },
        { $set: { opacSearchTemplate: buildDcsKohaSearchTemplate(settingsDoc.dcsKohaUrl) } }
      );
    }
    return;
  }

  if (legacyOpacSearchPattern.test(localStore.settings.opacSearchTemplate.trim())) {
    localStore.settings.opacSearchTemplate = buildDcsKohaSearchTemplate(
      localStore.settings.dcsKohaUrl
    );
    saveLocalStore();
  }
}

async function connectDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    useMongoDb = false;
    await migrateSharedDefaultImages();
    await ensureDcsKohaResource();
    await migrateDefaultOpacSearchToDcsKoha();
    saveLocalStore();
    console.log('MONGODB_URI not configured — using persistent local server store.');
    return;
  }

  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });
    }
    useMongoDb = true;
    await seedDatabaseIfEmpty();
    await migrateSharedDefaultImages();
    await ensureDcsKohaResource();
    await migrateDefaultOpacSearchToDcsKoha();
    console.log('Connected to MongoDB Atlas and verified DCS Library seed data.');
  } catch (error) {
    useMongoDb = false;
    await migrateSharedDefaultImages();
    await ensureDcsKohaResource();
    await migrateDefaultOpacSearchToDcsKoha();
    saveLocalStore();
    console.warn(
      'MongoDB Atlas connection unavailable; using persistent local server store:',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

export async function ensureDatabaseReady(): Promise<void> {
  if (useMongoDb && mongoose.connection.readyState === 1) {
    return;
  }
  if (!dbInitPromise) {
    dbInitPromise = connectDatabase().catch((err) => {
      dbInitPromise = null;
      throw err;
    });
  }
  await dbInitPromise;
}

function validateSiteSettingsPayload(body: Record<string, unknown>): SiteSettingsData {
  const announcementRaw =
    typeof body.announcement === 'object' && body.announcement !== null
      ? (body.announcement as Record<string, unknown>)
      : {};
  const welcomeRaw =
    typeof body.welcomeSection === 'object' && body.welcomeSection !== null
      ? (body.welcomeSection as Record<string, unknown>)
      : {};
  const welcomeParagraphsInput = Array.isArray(welcomeRaw.paragraphs)
    ? welcomeRaw.paragraphs
    : [];
  const welcomeParagraphs = welcomeParagraphsInput
    .slice(0, 12)
    .map((p) => assertPlainString(p, 'Welcome paragraph', { required: true, maxLength: 1000 }));

  const typographyRaw =
    typeof body.typography === 'object' && body.typography !== null
      ? (body.typography as Record<string, unknown>)
      : {};

  const libraryInfoRaw =
    typeof body.libraryInfo === 'object' && body.libraryInfo !== null
      ? (body.libraryInfo as Record<string, unknown>)
      : {};
  const contactRaw =
    typeof libraryInfoRaw.contact === 'object' && libraryInfoRaw.contact !== null
      ? (libraryInfoRaw.contact as Record<string, unknown>)
      : {};

  const hoursInput = Array.isArray(libraryInfoRaw.hours) ? libraryInfoRaw.hours : [];
  const hours = hoursInput.slice(0, 12).map((item) => {
    const row = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {};
    return {
      label: assertPlainString(row.label, 'Hour label', { required: true, maxLength: 100 }),
      time: assertPlainString(row.time, 'Hour time', { required: true, maxLength: 100 }),
    };
  });

  const limitsInput = Array.isArray(libraryInfoRaw.borrowingLimits)
    ? libraryInfoRaw.borrowingLimits
    : [];
  const borrowingLimits = limitsInput.slice(0, 12).map((item) => {
    const row = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {};
    return {
      category: assertPlainString(row.category, 'Member category', {
        required: true,
        maxLength: 80,
      }),
      maxBooks: assertPositiveInt(row.maxBooks, 'Max books', 1, 100),
      duration: assertPlainString(row.duration, 'Loan duration', {
        required: true,
        maxLength: 60,
      }),
      notes: assertPlainString(row.notes, 'Borrowing notes', { maxLength: 200 }),
    };
  });

  const rulesInput = Array.isArray(libraryInfoRaw.rules) ? libraryInfoRaw.rules : [];
  const rules = rulesInput
    .slice(0, 25)
    .map((rule) => assertPlainString(rule, 'Library rule', { required: true, maxLength: 350 }));

  const opacSearchTemplate = assertPlainString(body.opacSearchTemplate, 'OPAC search URL template', {
    required: true,
    maxLength: 500,
  });
  // Verify template starts with http:// or https://
  assertSafeUrl(opacSearchTemplate.replace('{query}', 'test'), 'OPAC search URL template', {
    required: true,
  });

  return {
    libraryName: assertPlainString(body.libraryName, 'Library name', {
      required: true,
      maxLength: 100,
    }),
    institutionName: assertPlainString(body.institutionName, 'Institution name', {
      required: true,
      maxLength: 180,
    }),
    heroHeading: assertPlainString(body.heroHeading, 'Hero heading', {
      required: true,
      maxLength: 140,
    }),
    heroSubtitle: assertPlainString(body.heroSubtitle, 'Hero subtitle', {
      required: true,
      maxLength: 500,
    }),
    heroImageUrl: assertSafeUrl(body.heroImageUrl, 'Hero image URL', {
      required: false,
      allowLocalAsset: true,
    }),
    heroImageCaption: assertPlainString(body.heroImageCaption, 'Hero image caption', {
      maxLength: 160,
    }),
    opacUrl: assertSafeUrl(body.opacUrl, 'CUSAT OPAC URL', { required: true }),
    opacSearchTemplate,
    unionOpacUrl: assertSafeUrl(body.unionOpacUrl, 'Union OPAC URL', { required: true }),
    dcsKohaLabel:
      assertPlainString(body.dcsKohaLabel, 'DCS Koha OPAC label', { maxLength: 80 }) ||
      DEFAULT_SITE_SETTINGS.dcsKohaLabel,
    dcsKohaUrl: assertSafeUrl(body.dcsKohaUrl, 'DCS Koha Students Login OPAC URL', {
      required: true,
    }),
    universityLibraryUrl: assertSafeUrl(body.universityLibraryUrl, 'University Library URL', {
      required: true,
    }),
    announcement: {
      enabled: assertBoolean(announcementRaw.enabled, false),
      message: assertPlainString(announcementRaw.message, 'Announcement message', {
        maxLength: 350,
      }),
      linkLabel: assertPlainString(announcementRaw.linkLabel, 'Announcement link label', {
        maxLength: 60,
      }),
      linkUrl: assertSafeUrl(announcementRaw.linkUrl, 'Announcement link URL', { required: false }),
    },
    welcomeSection: {
      heading:
        assertPlainString(welcomeRaw.heading, 'Welcome heading', { maxLength: 160 }) ||
        DEFAULT_SITE_SETTINGS.welcomeSection.heading,
      paragraphs:
        welcomeParagraphs.length > 0
          ? welcomeParagraphs
          : DEFAULT_SITE_SETTINGS.welcomeSection.paragraphs,
      imageUrl: assertSafeUrl(welcomeRaw.imageUrl, 'Welcome image URL', {
        required: false,
        allowLocalAsset: true,
      }),
    },
    typography: {
      headingFont: assertHeadingFont(typographyRaw.headingFont) as HeadingFontKey,
      bodyFont: assertBodyFont(typographyRaw.bodyFont) as BodyFontKey,
    },
    libraryInfo: {
      hours,
      borrowingLimits,
      rules,
      contact: {
        department: assertPlainString(contactRaw.department, 'Department', {
          required: true,
          maxLength: 140,
        }),
        university: assertPlainString(contactRaw.university, 'University', {
          required: true,
          maxLength: 160,
        }),
        address: assertPlainString(contactRaw.address, 'Address', {
          required: true,
          maxLength: 260,
        }),
        email: assertPlainString(contactRaw.email, 'Contact email', {
          required: true,
          maxLength: 120,
        }),
        phone: assertPlainString(contactRaw.phone, 'Contact phone', {
          maxLength: 60,
        }),
        librarianName: assertPlainString(contactRaw.librarianName, 'Librarian / Desk name', {
          maxLength: 120,
        }),
      },
    },
  };
}

export function createApiApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '5mb' }));

  const uploadsDir = isVercelRuntime
    ? '/tmp/dcs-library-uploads'
    : path.resolve(__dirname, 'uploads');

  if (!isVercelRuntime) {
    try {
      fs.mkdirSync(uploadsDir, { recursive: true });
    } catch {
      // Ignore if directory cannot be created
    }
  }

  // Basic security response headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Fast health check that does not block on remote database connectivity
  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true, database: useMongoDb ? 'mongodb' : 'local' });
  });

  // Ensure MongoDB / store initialization completes before API or upload routes execute
  app.use(['/api', '/uploads'], async (_req, res, next) => {
    try {
      await ensureDatabaseReady();
      next();
    } catch (error) {
      console.error('Database initialization error:', error);
      res.status(500).json({ error: 'Unable to initialize library database.' });
    }
  });

  // Serve uploaded images from MongoDB Atlas (Vercel-safe) or local disk
  const serveUploadedImage = async (req: Request, res: Response): Promise<void> => {
    const filename = String(req.params.filename ?? '').trim();
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid image filename.' });
      return;
    }

    try {
      if (useMongoDb) {
        const stored = await UploadedImageModel.findOne({ filename }).lean<{
          mimeType?: string;
          data?: Buffer | { buffer?: Buffer };
        }>();
        if (stored && stored.data) {
          const binary = Buffer.isBuffer(stored.data)
            ? stored.data
            : Buffer.from((stored.data as { buffer: Uint8Array }).buffer);
          res.setHeader('Content-Type', stored.mimeType || 'image/webp');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          res.send(binary);
          return;
        }
      }

      const resolvedPath = path.resolve(uploadsDir, filename);
      if (
        resolvedPath.startsWith(uploadsDir + path.sep) &&
        fs.existsSync(resolvedPath)
      ) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.sendFile(resolvedPath);
        return;
      }

      res.status(404).json({ error: 'Image not found.' });
    } catch (error) {
      console.error('Serve uploaded image error:', error);
      res.status(500).json({ error: 'Unable to load image.' });
    }
  };

  app.get('/api/uploads/:filename', (req, res) => {
    void serveUploadedImage(req, res);
  });
  app.get('/uploads/:filename', (req, res) => {
    void serveUploadedImage(req, res);
  });

  // ── Authenticated Image Upload Route (JPEG, PNG, WebP up to 2.5 MB) ────────
  app.post('/api/upload-image', requireAdmin, async (req, res) => {
    try {
      const mimeType = assertPlainString(req.body?.mimeType, 'Image type', {
        required: true,
        maxLength: 40,
      }).toLowerCase();
      const dataBase64 = assertPlainString(req.body?.dataBase64, 'Image data', {
        required: true,
        maxLength: 4_500_000,
      });

      const extMap: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
      };
      const ext = extMap[mimeType];
      if (!ext) {
        res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
        return;
      }

      const buffer = Buffer.from(dataBase64, 'base64');
      if (buffer.length === 0 || buffer.length > 2.5 * 1024 * 1024) {
        res.status(400).json({ error: 'Image file must be smaller than 2.5 MB.' });
        return;
      }

      // Verify binary magic bytes match declared image format
      const isJpeg =
        ext === 'jpg' &&
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;
      const isPng =
        ext === 'png' &&
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47;
      const isWebp =
        ext === 'webp' &&
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP';

      if (!isJpeg && !isPng && !isWebp) {
        res.status(400).json({ error: 'Uploaded file does not match a valid image format.' });
        return;
      }

      const safeFileName = `img_${crypto.randomUUID().replace(/-/g, '')}.${ext}`;

      if (useMongoDb) {
        await UploadedImageModel.create({
          filename: safeFileName,
          mimeType,
          data: buffer,
        });
        res.status(201).json({ imageUrl: `/api/uploads/${safeFileName}` });
        return;
      }

      fs.mkdirSync(uploadsDir, { recursive: true });
      const resolvedPath = path.resolve(uploadsDir, safeFileName);
      if (!resolvedPath.startsWith(uploadsDir + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination.' });
        return;
      }

      fs.writeFileSync(resolvedPath, buffer);
      res.status(201).json({ imageUrl: `/api/uploads/${safeFileName}` });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to upload image.',
      });
    }
  });

  // ── Public Bootstrap Route ─────────────────────────────────────────────────
  app.get('/api/bootstrap', async (_req, res) => {
    try {
      if (useMongoDb) {
        const [settingsDoc, resourceDocs, noticeDocs, archiveDocs, bookDocs] = await Promise.all([
          SiteSettingsModel.findOne({ singletonKey: 'main' }).lean<Record<string, unknown>>(),
          ResourceLinkModel.find({}).sort({ order: 1, createdAt: 1 }).lean<Record<string, unknown>[]>(),
          NoticeModel.find({}).sort({ pinned: -1, date: -1, createdAt: -1 }).lean<Record<string, unknown>[]>(),
          DepartmentArchiveModel.find({}).sort({ order: 1, createdAt: 1 }).lean<Record<string, unknown>[]>(),
          NewBookModel.find({}).sort({ order: 1, createdAt: -1 }).lean<Record<string, unknown>[]>(),
        ]);

        const welcomeDoc = settingsDoc?.welcomeSection as
          | SiteSettingsData['welcomeSection']
          | undefined;
        const typographyDoc = settingsDoc?.typography as
          | SiteSettingsData['typography']
          | undefined;

        const settings: SiteSettingsData = settingsDoc
          ? {
              libraryName: String(settingsDoc.libraryName ?? DEFAULT_SITE_SETTINGS.libraryName),
              institutionName: String(
                settingsDoc.institutionName ?? DEFAULT_SITE_SETTINGS.institutionName
              ),
              heroHeading: String(settingsDoc.heroHeading ?? DEFAULT_SITE_SETTINGS.heroHeading),
              heroSubtitle: String(settingsDoc.heroSubtitle ?? DEFAULT_SITE_SETTINGS.heroSubtitle),
              heroImageUrl:
                typeof settingsDoc.heroImageUrl === 'string'
                  ? settingsDoc.heroImageUrl
                  : DEFAULT_SITE_SETTINGS.heroImageUrl,
              heroImageCaption:
                typeof settingsDoc.heroImageCaption === 'string'
                  ? settingsDoc.heroImageCaption
                  : DEFAULT_SITE_SETTINGS.heroImageCaption,
              opacUrl: String(settingsDoc.opacUrl ?? DEFAULT_SITE_SETTINGS.opacUrl),
              opacSearchTemplate: String(
                settingsDoc.opacSearchTemplate ?? DEFAULT_SITE_SETTINGS.opacSearchTemplate
              ),
              unionOpacUrl: String(settingsDoc.unionOpacUrl ?? DEFAULT_SITE_SETTINGS.unionOpacUrl),
              dcsKohaLabel:
                typeof settingsDoc.dcsKohaLabel === 'string' && settingsDoc.dcsKohaLabel.trim()
                  ? settingsDoc.dcsKohaLabel
                  : DEFAULT_SITE_SETTINGS.dcsKohaLabel,
              dcsKohaUrl:
                typeof settingsDoc.dcsKohaUrl === 'string' && settingsDoc.dcsKohaUrl.trim()
                  ? settingsDoc.dcsKohaUrl
                  : DEFAULT_SITE_SETTINGS.dcsKohaUrl,
              universityLibraryUrl: String(
                settingsDoc.universityLibraryUrl ?? DEFAULT_SITE_SETTINGS.universityLibraryUrl
              ),
              announcement:
                (settingsDoc.announcement as SiteSettingsData['announcement']) ??
                DEFAULT_SITE_SETTINGS.announcement,
              welcomeSection:
                welcomeDoc && welcomeDoc.heading && Array.isArray(welcomeDoc.paragraphs) && welcomeDoc.paragraphs.length > 0
                  ? welcomeDoc
                  : DEFAULT_SITE_SETTINGS.welcomeSection,
              typography: {
                headingFont: assertHeadingFont(typographyDoc?.headingFont) as HeadingFontKey,
                bodyFont: assertBodyFont(typographyDoc?.bodyFont) as BodyFontKey,
              },
              libraryInfo:
                (settingsDoc.libraryInfo as SiteSettingsData['libraryInfo']) ??
                DEFAULT_SITE_SETTINGS.libraryInfo,
            }
          : DEFAULT_SITE_SETTINGS;

        res.json({
          settings,
          resources: resourceDocs.map(mapMongoResource),
          notices: noticeDocs.map(mapMongoNotice),
          archives: archiveDocs.map(mapMongoArchive),
          books: bookDocs.map(mapMongoBook),
        });
        return;
      }

      const sortedResources = [...localStore.resources].sort((a, b) => a.order - b.order);
      const sortedNotices = [...localStore.notices].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.date.localeCompare(a.date);
      });
      const sortedArchives = [...localStore.archives].sort((a, b) => a.order - b.order);
      const sortedBooks = [...localStore.books].sort((a, b) => a.order - b.order);

      res.json({
        settings: localStore.settings,
        resources: sortedResources,
        notices: sortedNotices,
        archives: sortedArchives,
        books: sortedBooks,
      });
    } catch (error) {
      console.error('Bootstrap error:', error);
      res.status(500).json({ error: 'Unable to load library portal data.' });
    }
  });

  // ── Auth Status, One-Time Setup, Login & Password Update ───────────────────
  app.get('/api/auth/status', async (req, res) => {
    try {
      const envOverride = getEnvAdminOverride();
      const storedAdmin = await getStoredAdmin();
      const needsSetup = !envOverride && !storedAdmin;
      const token = extractBearerToken(req);
      const payload = token ? verifyBearerToken(token) : null;

      res.json({
        authenticated: Boolean(payload),
        username: payload?.sub ?? null,
        needsSetup,
        envOverrideActive: Boolean(envOverride),
      });
    } catch (error) {
      console.error('Auth status error:', error);
      res.status(500).json({ error: 'Unable to verify authentication status.' });
    }
  });

  app.post('/api/auth/setup', async (req, res) => {
    try {
      const envOverride = getEnvAdminOverride();
      if (envOverride) {
        res.status(409).json({
          error: 'Admin credentials are already configured via server environment variables.',
        });
        return;
      }

      const existingAdmin = await getStoredAdmin();
      if (existingAdmin) {
        res.status(409).json({
          error: 'Admin account has already been initialized. Please sign in with your password.',
        });
        return;
      }

      const username = assertPlainString(req.body?.username, 'Username', {
        required: true,
        maxLength: 60,
      }).toLowerCase();
      const password = assertPlainString(req.body?.password, 'Password', {
        required: true,
        maxLength: 128,
      });

      if (password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters long.' });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);

      if (useMongoDb) {
        try {
          await AdminUserModel.create({
            singletonKey: 'primary-admin',
            username,
            passwordHash,
          });
        } catch (dupErr) {
          res.status(409).json({
            error: 'Librarian account has already been initialized. Please sign in with your password.',
          });
          return;
        }
      } else {
        if (localStore.admin) {
          res.status(409).json({
            error: 'Librarian account has already been initialized. Please sign in with your password.',
          });
          return;
        }
        localStore.admin = { username, passwordHash };
        saveLocalStore();
      }

      const token = issueAdminToken(username);
      res.status(201).json({ token, username });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Unable to complete admin setup.',
      });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const username = assertPlainString(req.body?.username, 'Username', {
        required: true,
        maxLength: 60,
      }).toLowerCase();
      const password = assertPlainString(req.body?.password, 'Password', {
        required: true,
        maxLength: 128,
      });

      const envOverride = getEnvAdminOverride();
      if (envOverride) {
        const userOk = timingSafeCompare(username, envOverride.username);
        const passOk = timingSafeCompare(password, envOverride.password);
        if (!userOk || !passOk) {
          res.status(401).json({ error: 'Invalid username or password.' });
          return;
        }
        const token = issueAdminToken(envOverride.username);
        res.json({ token, username: envOverride.username });
        return;
      }

      const storedAdmin = await getStoredAdmin();
      if (!storedAdmin) {
        res.status(409).json({
          error: 'No admin account has been initialized yet. Complete first-run setup first.',
          needsSetup: true,
        });
        return;
      }

      const userOk = timingSafeCompare(username, storedAdmin.username);
      const passOk = await bcrypt.compare(password, storedAdmin.passwordHash);
      if (!userOk || !passOk) {
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      const token = issueAdminToken(storedAdmin.username);
      res.json({ token, username: storedAdmin.username });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Login failed.',
      });
    }
  });

  app.post('/api/auth/password', requireAdmin, async (req: AuthedRequest, res) => {
    try {
      if (getEnvAdminOverride()) {
        res.status(400).json({
          error:
            'Password is managed via the ADMIN_PASSWORD environment variable. Update it in your environment settings.',
        });
        return;
      }

      const currentPassword = assertPlainString(req.body?.currentPassword, 'Current password', {
        required: true,
        maxLength: 128,
      });
      const newPassword = assertPlainString(req.body?.newPassword, 'New password', {
        required: true,
        maxLength: 128,
      });

      if (newPassword.length < 6) {
        res.status(400).json({ error: 'New password must be at least 6 characters long.' });
        return;
      }

      const storedAdmin = await getStoredAdmin();
      if (!storedAdmin) {
        res.status(404).json({ error: 'Admin account not found.' });
        return;
      }

      const currentOk = await bcrypt.compare(currentPassword, storedAdmin.passwordHash);
      if (!currentOk) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      if (useMongoDb) {
        await AdminUserModel.updateOne(
          { username: storedAdmin.username },
          { $set: { passwordHash: newHash } }
        );
      } else if (localStore.admin) {
        localStore.admin.passwordHash = newHash;
        saveLocalStore();
      }

      res.json({ ok: true, message: 'Librarian password updated.' });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update password.',
      });
    }
  });

  // ── Protected Settings Route ───────────────────────────────────────────────
  app.put('/api/settings', requireAdmin, async (req, res) => {
    try {
      const validated = validateSiteSettingsPayload(req.body ?? {});

      if (useMongoDb) {
        await SiteSettingsModel.findOneAndUpdate(
          { singletonKey: 'main' },
          { $set: validated },
          { upsert: true, new: true }
        );
      } else {
        localStore.settings = validated;
        saveLocalStore();
      }

      res.json({ settings: validated });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Invalid site settings.',
      });
    }
  });

  // ── Protected Resource CRUD & Reorder Routes ───────────────────────────────
  app.post('/api/resources', requireAdmin, async (req, res) => {
    try {
      const title = assertPlainString(req.body?.title, 'Title', { required: true, maxLength: 120 });
      const description = assertPlainString(req.body?.description, 'Description', {
        required: true,
        maxLength: 320,
      });
      const url = assertSafeUrl(req.body?.url, 'Portal URL', { required: true });
      const imageUrl = assertSafeUrl(req.body?.imageUrl, 'Image URL', {
        required: false,
        allowLocalAsset: true,
      });
      const category = assertCategory(req.body?.category) as ResourceCategory;
      const featured = assertBoolean(req.body?.featured, false);
      const motifStyle = assertMotifStyle(req.body?.motifStyle) as ResourceLinkItem['motifStyle'];
      const monogram =
        assertPlainString(req.body?.monogram, 'Monogram', { maxLength: 3 }).toUpperCase() ||
        deriveMonogram(title);

      if (useMongoDb) {
        const count = await ResourceLinkModel.countDocuments();
        const created = await ResourceLinkModel.create({
          title,
          description,
          url,
          imageUrl,
          category,
          featured,
          order: count + 1,
          monogram,
          motifStyle,
        });
        res.status(201).json({ resource: mapMongoResource(created.toObject()) });
        return;
      }

      const maxOrder = localStore.resources.reduce((acc, r) => Math.max(acc, r.order), 0);
      const created: ResourceLinkItem = {
        id: `res-${crypto.randomUUID().slice(0, 8)}`,
        title,
        description,
        url,
        imageUrl,
        category,
        featured,
        order: maxOrder + 1,
        monogram,
        motifStyle,
      };
      localStore.resources.push(created);
      saveLocalStore();
      res.status(201).json({ resource: created });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to create resource.',
      });
    }
  });

  app.put('/api/resources/reorder', requireAdmin, async (req, res) => {
    try {
      const orderedIds = req.body?.orderedIds;
      if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
        res.status(400).json({ error: 'orderedIds array is required.' });
        return;
      }
      const cleanIds = orderedIds.map((id) =>
        assertPlainString(id, 'Resource ID', { required: true, maxLength: 80 })
      );

      if (useMongoDb) {
        await Promise.all(
          cleanIds.map((id, index) =>
            mongoose.isValidObjectId(id)
              ? ResourceLinkModel.updateOne({ _id: id }, { $set: { order: index + 1 } })
              : Promise.resolve()
          )
        );
        const docs = await ResourceLinkModel.find({})
          .sort({ order: 1, createdAt: 1 })
          .lean<Record<string, unknown>[]>();
        res.json({ resources: docs.map(mapMongoResource) });
        return;
      }

      const orderMap = new Map(cleanIds.map((id, idx) => [id, idx + 1]));
      localStore.resources = localStore.resources
        .map((r) => ({ ...r, order: orderMap.get(r.id) ?? r.order }))
        .sort((a, b) => a.order - b.order);
      saveLocalStore();
      res.json({ resources: localStore.resources });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to reorder resources.',
      });
    }
  });

  app.put('/api/resources/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Resource ID', {
        required: true,
        maxLength: 80,
      });
      const title = assertPlainString(req.body?.title, 'Title', { required: true, maxLength: 120 });
      const description = assertPlainString(req.body?.description, 'Description', {
        required: true,
        maxLength: 320,
      });
      const url = assertSafeUrl(req.body?.url, 'Portal URL', { required: true });
      const imageUrl = assertSafeUrl(req.body?.imageUrl, 'Image URL', {
        required: false,
        allowLocalAsset: true,
      });
      const category = assertCategory(req.body?.category) as ResourceCategory;
      const featured = assertBoolean(req.body?.featured, false);
      const motifStyle = assertMotifStyle(req.body?.motifStyle) as ResourceLinkItem['motifStyle'];
      const monogram =
        assertPlainString(req.body?.monogram, 'Monogram', { maxLength: 3 }).toUpperCase() ||
        deriveMonogram(title);

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        const updated = await ResourceLinkModel.findByIdAndUpdate(
          id,
          { $set: { title, description, url, imageUrl, category, featured, monogram, motifStyle } },
          { new: true }
        ).lean<Record<string, unknown>>();
        if (!updated) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        res.json({ resource: mapMongoResource(updated) });
        return;
      }

      const idx = localStore.resources.findIndex((r) => r.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Resource not found.' });
        return;
      }
      localStore.resources[idx] = {
        ...localStore.resources[idx],
        title,
        description,
        url,
        imageUrl,
        category,
        featured,
        monogram,
        motifStyle,
      };
      saveLocalStore();
      res.json({ resource: localStore.resources[idx] });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update resource.',
      });
    }
  });

  app.delete('/api/resources/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Resource ID', {
        required: true,
        maxLength: 80,
      });

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        const deleted = await ResourceLinkModel.findByIdAndDelete(id);
        if (!deleted) {
          res.status(404).json({ error: 'Resource not found.' });
          return;
        }
        res.json({ ok: true });
        return;
      }

      const before = localStore.resources.length;
      localStore.resources = localStore.resources.filter((r) => r.id !== id);
      if (localStore.resources.length === before) {
        res.status(404).json({ error: 'Resource not found.' });
        return;
      }
      saveLocalStore();
      res.json({ ok: true });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to delete resource.',
      });
    }
  });

  // ── Protected Notices CRUD Routes ──────────────────────────────────────────
  app.post('/api/notices', requireAdmin, async (req, res) => {
    try {
      const title = assertPlainString(req.body?.title, 'Notice title', {
        required: true,
        maxLength: 160,
      });
      const content = assertPlainString(req.body?.content, 'Notice details', {
        required: true,
        maxLength: 1200,
      });
      const date = assertPlainString(req.body?.date, 'Date', {
        required: true,
        maxLength: 30,
      });
      const category =
        assertPlainString(req.body?.category, 'Category', { maxLength: 50 }) || 'General';
      const pinned = assertBoolean(req.body?.pinned, false);

      if (useMongoDb) {
        const created = await NoticeModel.create({ title, content, date, category, pinned });
        res.status(201).json({ notice: mapMongoNotice(created.toObject()) });
        return;
      }

      const created: NoticeItem = {
        id: `notice-${crypto.randomUUID().slice(0, 8)}`,
        title,
        content,
        date,
        category,
        pinned,
      };
      localStore.notices.unshift(created);
      saveLocalStore();
      res.status(201).json({ notice: created });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to create notice.',
      });
    }
  });

  app.put('/api/notices/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Notice ID', { required: true, maxLength: 80 });
      const title = assertPlainString(req.body?.title, 'Notice title', {
        required: true,
        maxLength: 160,
      });
      const content = assertPlainString(req.body?.content, 'Notice details', {
        required: true,
        maxLength: 1200,
      });
      const date = assertPlainString(req.body?.date, 'Date', {
        required: true,
        maxLength: 30,
      });
      const category =
        assertPlainString(req.body?.category, 'Category', { maxLength: 50 }) || 'General';
      const pinned = assertBoolean(req.body?.pinned, false);

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Notice not found.' });
          return;
        }
        const updated = await NoticeModel.findByIdAndUpdate(
          id,
          { $set: { title, content, date, category, pinned } },
          { new: true }
        ).lean<Record<string, unknown>>();
        if (!updated) {
          res.status(404).json({ error: 'Notice not found.' });
          return;
        }
        res.json({ notice: mapMongoNotice(updated) });
        return;
      }

      const idx = localStore.notices.findIndex((n) => n.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Notice not found.' });
        return;
      }
      localStore.notices[idx] = { id, title, content, date, category, pinned };
      saveLocalStore();
      res.json({ notice: localStore.notices[idx] });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update notice.',
      });
    }
  });

  app.delete('/api/notices/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Notice ID', { required: true, maxLength: 80 });

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Notice not found.' });
          return;
        }
        const deleted = await NoticeModel.findByIdAndDelete(id);
        if (!deleted) {
          res.status(404).json({ error: 'Notice not found.' });
          return;
        }
        res.json({ ok: true });
        return;
      }

      const before = localStore.notices.length;
      localStore.notices = localStore.notices.filter((n) => n.id !== id);
      if (localStore.notices.length === before) {
        res.status(404).json({ error: 'Notice not found.' });
        return;
      }
      saveLocalStore();
      res.json({ ok: true });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to delete notice.',
      });
    }
  });

  // ── Protected Department Archives CRUD Routes ──────────────────────────────
  app.post('/api/archives', requireAdmin, async (req, res) => {
    try {
      const title = assertPlainString(req.body?.title, 'Archive title', {
        required: true,
        maxLength: 140,
      });
      const description = assertPlainString(req.body?.description, 'Description', {
        required: true,
        maxLength: 320,
      });
      const url = assertSafeUrl(req.body?.url, 'Archive URL', { required: true });
      const category =
        assertPlainString(req.body?.category, 'Category', { maxLength: 50 }) || 'Archive';
      const updatedLabel = assertPlainString(req.body?.updatedLabel, 'Updated label', {
        maxLength: 60,
      });

      if (useMongoDb) {
        const count = await DepartmentArchiveModel.countDocuments();
        const created = await DepartmentArchiveModel.create({
          title,
          description,
          url,
          category,
          updatedLabel,
          order: count + 1,
        });
        res.status(201).json({ archive: mapMongoArchive(created.toObject()) });
        return;
      }

      const maxOrder = localStore.archives.reduce((acc, a) => Math.max(acc, a.order), 0);
      const created: DepartmentArchiveItem = {
        id: `arch-${crypto.randomUUID().slice(0, 8)}`,
        title,
        description,
        url,
        category,
        updatedLabel,
        order: maxOrder + 1,
      };
      localStore.archives.push(created);
      saveLocalStore();
      res.status(201).json({ archive: created });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to create archive link.',
      });
    }
  });

  app.put('/api/archives/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Archive ID', { required: true, maxLength: 80 });
      const title = assertPlainString(req.body?.title, 'Archive title', {
        required: true,
        maxLength: 140,
      });
      const description = assertPlainString(req.body?.description, 'Description', {
        required: true,
        maxLength: 320,
      });
      const url = assertSafeUrl(req.body?.url, 'Archive URL', { required: true });
      const category =
        assertPlainString(req.body?.category, 'Category', { maxLength: 50 }) || 'Archive';
      const updatedLabel = assertPlainString(req.body?.updatedLabel, 'Updated label', {
        maxLength: 60,
      });

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Archive link not found.' });
          return;
        }
        const updated = await DepartmentArchiveModel.findByIdAndUpdate(
          id,
          { $set: { title, description, url, category, updatedLabel } },
          { new: true }
        ).lean<Record<string, unknown>>();
        if (!updated) {
          res.status(404).json({ error: 'Archive link not found.' });
          return;
        }
        res.json({ archive: mapMongoArchive(updated) });
        return;
      }

      const idx = localStore.archives.findIndex((a) => a.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Archive link not found.' });
        return;
      }
      localStore.archives[idx] = {
        ...localStore.archives[idx],
        title,
        description,
        url,
        category,
        updatedLabel,
      };
      saveLocalStore();
      res.json({ archive: localStore.archives[idx] });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update archive link.',
      });
    }
  });

  app.delete('/api/archives/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Archive ID', { required: true, maxLength: 80 });

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Archive link not found.' });
          return;
        }
        const deleted = await DepartmentArchiveModel.findByIdAndDelete(id);
        if (!deleted) {
          res.status(404).json({ error: 'Archive link not found.' });
          return;
        }
        res.json({ ok: true });
        return;
      }

      const before = localStore.archives.length;
      localStore.archives = localStore.archives.filter((a) => a.id !== id);
      if (localStore.archives.length === before) {
        res.status(404).json({ error: 'Archive link not found.' });
        return;
      }
      saveLocalStore();
      res.json({ ok: true });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to delete archive link.',
      });
    }
  });

  // ── Protected Newly Added Books CRUD Routes ────────────────────────────────
  app.post('/api/books', requireAdmin, async (req, res) => {
    try {
      const title = assertPlainString(req.body?.title, 'Book title', {
        required: true,
        maxLength: 160,
      });
      const author = assertPlainString(req.body?.author, 'Author', {
        required: true,
        maxLength: 140,
      });
      const category =
        assertPlainString(req.body?.category, 'Subject', { maxLength: 60 }) || 'Computer Science';
      const edition = assertPlainString(req.body?.edition, 'Edition', { maxLength: 80 });
      const callNumber = assertPlainString(req.body?.callNumber, 'Call number', { maxLength: 40 });
      const addedDate =
        assertPlainString(req.body?.addedDate, 'Added date', { maxLength: 30 }) ||
        new Date().toISOString().slice(0, 10);
      const summary = assertPlainString(req.body?.summary, 'Summary', { maxLength: 360 });
      const coverImageUrl = assertSafeUrl(req.body?.coverImageUrl, 'Cover Image URL', {
        required: false,
        allowLocalAsset: true,
      });
      const catalogUrl = assertSafeUrl(req.body?.catalogUrl, 'Catalog URL', { required: false });

      if (useMongoDb) {
        const minOrderDoc = await NewBookModel.findOne({})
          .sort({ order: 1 })
          .lean<{ order?: number }>();
        const nextOrder = (minOrderDoc?.order ?? 1) - 1;
        const created = await NewBookModel.create({
          title,
          author,
          category,
          edition,
          callNumber,
          addedDate,
          summary,
          coverImageUrl,
          catalogUrl,
          order: nextOrder,
        });
        res.status(201).json({ book: mapMongoBook(created.toObject()) });
        return;
      }

      const minOrder = localStore.books.reduce((min, item) => Math.min(min, item.order), 1);
      const created: NewBookItem = {
        id: `book-${crypto.randomUUID().slice(0, 8)}`,
        title,
        author,
        category,
        edition,
        callNumber,
        addedDate,
        summary,
        coverImageUrl,
        catalogUrl,
        order: minOrder - 1,
      };
      localStore.books.unshift(created);
      saveLocalStore();
      res.status(201).json({ book: created });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to add book.',
      });
    }
  });

  app.put('/api/books/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Book ID', { required: true, maxLength: 80 });
      const title = assertPlainString(req.body?.title, 'Book title', {
        required: true,
        maxLength: 160,
      });
      const author = assertPlainString(req.body?.author, 'Author', {
        required: true,
        maxLength: 140,
      });
      const category =
        assertPlainString(req.body?.category, 'Subject', { maxLength: 60 }) || 'Computer Science';
      const edition = assertPlainString(req.body?.edition, 'Edition', { maxLength: 80 });
      const callNumber = assertPlainString(req.body?.callNumber, 'Call number', { maxLength: 40 });
      const addedDate = assertPlainString(req.body?.addedDate, 'Added date', { maxLength: 30 });
      const summary = assertPlainString(req.body?.summary, 'Summary', { maxLength: 360 });
      const coverImageUrl = assertSafeUrl(req.body?.coverImageUrl, 'Cover Image URL', {
        required: false,
        allowLocalAsset: true,
      });
      const catalogUrl = assertSafeUrl(req.body?.catalogUrl, 'Catalog URL', { required: false });

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Book not found.' });
          return;
        }
        const updated = await NewBookModel.findByIdAndUpdate(
          id,
          {
            $set: {
              title,
              author,
              category,
              edition,
              callNumber,
              addedDate,
              summary,
              coverImageUrl,
              catalogUrl,
            },
          },
          { new: true }
        ).lean<Record<string, unknown>>();
        if (!updated) {
          res.status(404).json({ error: 'Book not found.' });
          return;
        }
        res.json({ book: mapMongoBook(updated) });
        return;
      }

      const idx = localStore.books.findIndex((b) => b.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Book not found.' });
        return;
      }
      localStore.books[idx] = {
        ...localStore.books[idx],
        title,
        author,
        category,
        edition,
        callNumber,
        addedDate,
        summary,
        coverImageUrl,
        catalogUrl,
      };
      saveLocalStore();
      res.json({ book: localStore.books[idx] });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to update book.',
      });
    }
  });

  app.delete('/api/books/:id', requireAdmin, async (req, res) => {
    try {
      const id = assertPlainString(req.params.id, 'Book ID', { required: true, maxLength: 80 });

      if (useMongoDb) {
        if (!mongoose.isValidObjectId(id)) {
          res.status(404).json({ error: 'Book not found.' });
          return;
        }
        const deleted = await NewBookModel.findByIdAndDelete(id);
        if (!deleted) {
          res.status(404).json({ error: 'Book not found.' });
          return;
        }
        res.json({ ok: true });
        return;
      }

      const before = localStore.books.length;
      localStore.books = localStore.books.filter((b) => b.id !== id);
      if (localStore.books.length === before) {
        res.status(404).json({ error: 'Book not found.' });
        return;
      }
      saveLocalStore();
      res.json({ ok: true });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Failed to delete book.',
      });
    }
  });

  return app;
}

async function startServer(): Promise<void> {
  // Warm up database connection in the background; /api and /uploads routes await ensureDatabaseReady()
  void ensureDatabaseReady().catch((err) => {
    console.error('Background database warmup failed:', err);
  });

  const app = createApiApp();

  // ── Vite Dev Middleware or Production Static Build ─────────────────────────
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProduction) {
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      })
    );
    app.use((req, res, next) => {
      vitePromise
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`DCS Library · CUSAT server running on http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err) => {
    console.error('Failed to bind server port:', err);
    process.exitCode = 1;
  });
}

const isDirectExecution = (() => {
  if (typeof process === 'undefined' || !process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(__filename);
  } catch {
    return path.resolve(process.argv[1]) === __filename;
  }
})();

if (!isVercelRuntime && isDirectExecution) {
  void startServer().catch((err) => {
    console.error('Fatal server startup error:', err);
    process.exitCode = 1;
  });
}
