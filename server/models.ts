import mongoose from 'mongoose';

const { Schema } = mongoose;

const libraryHourSchema = new Schema(
  {
    label: { type: String, required: true },
    time: { type: String, required: true },
  },
  { _id: false }
);

const borrowingLimitSchema = new Schema(
  {
    category: { type: String, required: true },
    maxBooks: { type: Number, required: true },
    duration: { type: String, required: true },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const siteSettingsSchema = new Schema(
  {
    singletonKey: { type: String, required: true, unique: true, default: 'main' },
    libraryName: { type: String, required: true },
    institutionName: { type: String, required: true },
    heroHeading: { type: String, required: true },
    heroSubtitle: { type: String, required: true },
    heroImageUrl: { type: String, default: '' },
    heroImageCaption: { type: String, default: '' },
    opacUrl: { type: String, required: true },
    opacSearchTemplate: { type: String, required: true },
    unionOpacUrl: { type: String, required: true },
    dcsKohaLabel: { type: String, default: 'DCS Koha Students Login OPAC' },
    dcsKohaUrl: { type: String, default: 'http://172.16.65.240:8000/' },
    universityLibraryUrl: { type: String, required: true },
    announcement: {
      enabled: { type: Boolean, default: true },
      message: { type: String, default: '' },
      linkLabel: { type: String, default: '' },
      linkUrl: { type: String, default: '' },
    },
    welcomeSection: {
      heading: { type: String, default: '' },
      paragraphs: { type: [String], default: [] },
      imageUrl: { type: String, default: '' },
    },
    typography: {
      headingFont: { type: String, default: 'Fraunces' },
      bodyFont: { type: String, default: 'Plus Jakarta Sans' },
    },
    libraryInfo: {
      hours: { type: [libraryHourSchema], default: [] },
      borrowingLimits: { type: [borrowingLimitSchema], default: [] },
      rules: { type: [String], default: [] },
      contact: {
        department: { type: String, default: '' },
        university: { type: String, default: '' },
        address: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        librarianName: { type: String, default: '' },
      },
    },
  },
  { timestamps: true }
);

const resourceLinkSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    url: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    category: {
      type: String,
      enum: [
        'CUSAT Portals',
        'E-Journals & Databases',
        'Theses & Repositories',
        'E-Books & Research',
      ],
      required: true,
    },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    monogram: { type: String, default: 'CS' },
    motifStyle: {
      type: String,
      enum: ['campus', 'catalog', 'repository', 'journals', 'ebooks', 'network', 'legal', 'data'],
      default: 'campus',
    },
  },
  { timestamps: true }
);

const noticeSchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    date: { type: String, required: true },
    pinned: { type: Boolean, default: false },
    category: { type: String, default: 'General' },
  },
  { timestamps: true }
);

const departmentArchiveSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    url: { type: String, required: true },
    category: { type: String, default: 'Archive' },
    updatedLabel: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const adminUserSchema = new Schema(
  {
    singletonKey: { type: String, required: true, unique: true, default: 'primary-admin' },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const newBookSchema = new Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, default: 'Computer Science' },
    edition: { type: String, default: '' },
    callNumber: { type: String, default: '' },
    addedDate: { type: String, default: '' },
    summary: { type: String, default: '' },
    coverImageUrl: { type: String, default: '' },
    catalogUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const uploadedImageSchema = new Schema(
  {
    filename: { type: String, required: true, unique: true, index: true },
    mimeType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export const SiteSettingsModel =
  mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);

export const ResourceLinkModel =
  mongoose.models.ResourceLink || mongoose.model('ResourceLink', resourceLinkSchema);

export const NoticeModel = mongoose.models.Notice || mongoose.model('Notice', noticeSchema);

export const DepartmentArchiveModel =
  mongoose.models.DepartmentArchive ||
  mongoose.model('DepartmentArchive', departmentArchiveSchema);

export const AdminUserModel =
  mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);

export const NewBookModel =
  mongoose.models.NewBook || mongoose.model('NewBook', newBookSchema);

export const UploadedImageModel =
  mongoose.models.UploadedImage || mongoose.model('UploadedImage', uploadedImageSchema);
