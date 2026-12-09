import 'dotenv/config';
import mongoose from 'mongoose';
import {
  DEFAULT_ARCHIVES,
  DEFAULT_NEW_BOOKS,
  DEFAULT_NOTICES,
  DEFAULT_RESOURCES,
  DEFAULT_SITE_SETTINGS,
} from './defaultData.ts';
import {
  DepartmentArchiveModel,
  NewBookModel,
  NoticeModel,
  ResourceLinkModel,
  SiteSettingsModel,
} from './models.ts';

export async function seedDatabaseIfEmpty(): Promise<{
  seededSettings: boolean;
  seededResources: number;
  seededNotices: number;
  seededArchives: number;
  seededBooks: number;
}> {
  let seededSettings = false;
  let seededResources = 0;
  let seededNotices = 0;
  let seededArchives = 0;
  let seededBooks = 0;

  const existingSettings = await SiteSettingsModel.findOne({ singletonKey: 'main' }).lean();
  if (!existingSettings) {
    await SiteSettingsModel.create({
      singletonKey: 'main',
      ...DEFAULT_SITE_SETTINGS,
    });
    seededSettings = true;
  }

  const resourceCount = await ResourceLinkModel.countDocuments();
  if (resourceCount === 0) {
    await ResourceLinkModel.insertMany(DEFAULT_RESOURCES);
    seededResources = DEFAULT_RESOURCES.length;
  }

  const noticeCount = await NoticeModel.countDocuments();
  if (noticeCount === 0) {
    await NoticeModel.insertMany(DEFAULT_NOTICES);
    seededNotices = DEFAULT_NOTICES.length;
  }

  const archiveCount = await DepartmentArchiveModel.countDocuments();
  if (archiveCount === 0) {
    await DepartmentArchiveModel.insertMany(DEFAULT_ARCHIVES);
    seededArchives = DEFAULT_ARCHIVES.length;
  }

  const bookCount = await NewBookModel.countDocuments();
  if (bookCount === 0) {
    await NewBookModel.insertMany(DEFAULT_NEW_BOOKS);
    seededBooks = DEFAULT_NEW_BOOKS.length;
  }

  return { seededSettings, seededResources, seededNotices, seededArchives, seededBooks };
}

async function runStandaloneSeed() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error('MONGODB_URI is not set. Add MONGODB_URI to your .env file before seeding.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    const result = await seedDatabaseIfEmpty();
    console.log('CUSAT DCS Library seed complete:', result);
  } catch (err) {
    console.error('Failed to seed MongoDB Atlas:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed.ts');

if (isDirectExecution) {
  void runStandaloneSeed();
}
