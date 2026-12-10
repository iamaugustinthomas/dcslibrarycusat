import { useState } from 'react';
import {
  ArrowUpRight,
  Image as ImageIcon,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Type,
  X,
} from 'lucide-react';
import type { SiteSettingsData } from '../types/library';
import { toSafeHref } from '../utils/url';

interface HeaderProps {
  settings: SiteSettingsData;
  isAdmin: boolean;
  adminUsername: string | null;
  bannerDismissed: boolean;
  onDismissBanner: () => void;
  onOpenAdminLogin: () => void;
  onLogout: () => void;
  onAddResource: () => void;
  onAddNotice: () => void;
  onOpenSettings: () => void;
  onOpenImages: () => void;
  onOpenFonts: () => void;
}

const NAV_ITEMS = [
  { label: 'Catalog', href: '#catalog' },
  { label: 'Newly Added', href: '#new-arrivals' },
  { label: 'Resources', href: '#resources' },
  { label: 'Notices', href: '#notices' },
  { label: 'Library Info', href: '#library-info' },
];

export function Header({
  settings,
  isAdmin,
  adminUsername,
  bannerDismissed,
  onDismissBanner,
  onOpenAdminLogin,
  onLogout,
  onAddResource,
  onAddNotice,
  onOpenSettings,
  onOpenImages,
  onOpenFonts,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const universityLibraryHref = toSafeHref(
    settings.universityLibraryUrl,
    'http://library.cusat.ac.in/'
  );
  const announcementLinkHref = toSafeHref(settings.announcement.linkUrl, '');
  const showAnnouncement =
    settings.announcement.enabled &&
    settings.announcement.message.trim().length > 0 &&
    !bannerDismissed;

  return (
    <>
      {isAdmin && (
        <div className="border-b border-slate-800 bg-[#0F172A] text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-white">
                <ShieldCheck className="h-4 w-4 text-sky-300" aria-hidden="true" />
                Librarian Mode Active
              </span>
              {adminUsername && (
                <>
                  <span className="text-slate-500" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-300">Signed in as {adminUsername}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onAddResource}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Resource
              </button>
              <button
                type="button"
                onClick={onAddNotice}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Notice
              </button>
              <button
                type="button"
                onClick={onOpenImages}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Change Images
              </button>
              <button
                type="button"
                onClick={onOpenFonts}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                Fonts
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Site Settings
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-serif text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 sm:text-xl"
          >
            {settings.libraryName}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-[#1E3A8A] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
            {!isAdmin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-[#1E3A8A] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
              >
                Librarian Login
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={universityLibraryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#172554] whitespace-nowrap shrink-0"
            >
              <span>University Library</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-[#1E3A8A]"
                >
                  {item.label}
                </a>
              ))}
              {!isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdminLogin();
                  }}
                  className="mt-1 rounded-md px-3 py-2.5 text-left text-base font-medium text-[#1E3A8A] hover:bg-slate-50"
                >
                  Librarian Login
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      {showAnnouncement && (
        <div
          role="region"
          aria-label="Library announcement"
          className="border-b border-slate-200 bg-[#EFF4FB] text-[#0F172A]"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs sm:px-6 sm:text-sm lg:px-8">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 leading-snug">
              <span className="font-semibold text-[#1E3A8A]">Notice</span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <p className="text-slate-800">{settings.announcement.message}</p>
              {settings.announcement.linkLabel && announcementLinkHref && (
                <a
                  href={announcementLinkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] underline underline-offset-4 hover:text-[#172554] whitespace-nowrap"
                >
                  {settings.announcement.linkLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  aria-label="Edit announcement banner"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-white/70 hover:text-[#0F172A]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onDismissBanner}
                aria-label="Dismiss announcement"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-white/70 hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
