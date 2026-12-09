export type ResourceCategory =
  | 'CUSAT Portals'
  | 'E-Journals & Databases'
  | 'Theses & Repositories'
  | 'E-Books & Research';

export interface AnnouncementConfig {
  enabled: boolean;
  message: string;
  linkLabel: string;
  linkUrl: string;
}

export interface LibraryHourItem {
  label: string;
  time: string;
}

export interface BorrowingLimitItem {
  category: string;
  maxBooks: number;
  duration: string;
  notes: string;
}

export interface LibraryContactInfo {
  department: string;
  university: string;
  address: string;
  email: string;
  phone: string;
  librarianName: string;
}

export interface LibraryInfoConfig {
  hours: LibraryHourItem[];
  borrowingLimits: BorrowingLimitItem[];
  rules: string[];
  contact: LibraryContactInfo;
}

export type HeadingFontKey =
  | 'Fraunces'
  | 'Playfair Display'
  | 'Lora'
  | 'Cormorant Garamond'
  | 'Plus Jakarta Sans'
  | 'Bricolage Grotesque'
  | 'System UI'
  | 'System Serif'
  | 'System Transitional'
  | 'System Didone'
  | 'System Neo-Grotesque';

export type BodyFontKey =
  | 'Plus Jakarta Sans'
  | 'DM Sans'
  | 'Manrope'
  | 'Public Sans'
  | 'Source Serif 4'
  | 'System UI'
  | 'System Humanist'
  | 'System Neo-Grotesque'
  | 'System Serif'
  | 'System Transitional';

export interface TypographyConfig {
  headingFont: HeadingFontKey;
  bodyFont: BodyFontKey;
}

export interface WelcomeSectionConfig {
  heading: string;
  paragraphs: string[];
  imageUrl: string;
}

export interface SiteSettingsData {
  libraryName: string;
  institutionName: string;
  heroHeading: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageCaption: string;
  opacUrl: string;
  opacSearchTemplate: string;
  unionOpacUrl: string;
  dcsKohaLabel: string;
  dcsKohaUrl: string;
  universityLibraryUrl: string;
  announcement: AnnouncementConfig;
  welcomeSection: WelcomeSectionConfig;
  typography: TypographyConfig;
  libraryInfo: LibraryInfoConfig;
}

export interface ResourceLinkItem {
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  category: ResourceCategory;
  featured: boolean;
  order: number;
  monogram: string;
  motifStyle: 'campus' | 'catalog' | 'repository' | 'journals' | 'ebooks' | 'network' | 'legal' | 'data';
}

export interface NoticeItem {
  id: string;
  title: string;
  content: string;
  date: string;
  pinned: boolean;
  category: string;
}

export interface DepartmentArchiveItem {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  updatedLabel: string;
  order: number;
}

export interface NewBookItem {
  id: string;
  title: string;
  author: string;
  category: string;
  edition: string;
  callNumber: string;
  addedDate: string;
  summary: string;
  coverImageUrl: string;
  catalogUrl: string;
  order: number;
}

export interface BootstrapPayload {
  settings: SiteSettingsData;
  resources: ResourceLinkItem[];
  notices: NoticeItem[];
  archives: DepartmentArchiveItem[];
  books: NewBookItem[];
}

export interface AuthStatusResponse {
  authenticated: boolean;
  username: string | null;
  needsSetup: boolean;
  envOverrideActive: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
