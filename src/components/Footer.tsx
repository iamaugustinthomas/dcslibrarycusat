import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { SiteSettingsData } from '../types/library';
import { toSafeHref } from '../utils/url';
import { MaintainerCardModal } from './MaintainerCardModal';

interface FooterProps {
  settings: SiteSettingsData;
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onOpenSettings: () => void;
}

export function Footer({
  settings,
  isAdmin,
  onOpenAdminLogin,
  onOpenSettings,
}: FooterProps) {
  const [maintainerOpen, setMaintainerOpen] = useState(false);

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <p className="font-serif text-lg font-semibold text-[#0F172A]">
              {settings.libraryName}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings.institutionName}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {settings.libraryInfo.contact.address}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <a
              href={toSafeHref(settings.universityLibraryUrl, 'http://library.cusat.ac.in/')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-[#1E3A8A]"
            >
              University Library
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={toSafeHref(settings.opacUrl, 'http://opac.cusat.ac.in/')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-[#1E3A8A]"
            >
              CUSAT OPAC
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={toSafeHref(settings.unionOpacUrl, 'http://unionopac.cusat.ac.in/')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-[#1E3A8A]"
            >
              Union OPAC
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="http://dyuthi.cusat.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-[#1E3A8A]"
            >
              Dyuthi Repository
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {isAdmin ? (
              <button
                type="button"
                onClick={onOpenSettings}
                className="font-medium text-[#1E3A8A] hover:underline hover:underline-offset-4"
              >
                Site Settings
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="font-medium text-slate-600 hover:text-[#1E3A8A]"
              >
                Librarian Login
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.libraryInfo.contact.department}, CUSAT.
          </p>
          <button
            type="button"
            onClick={() => setMaintainerOpen(true)}
            className="w-fit cursor-pointer whitespace-nowrap font-medium text-slate-500 transition-colors hover:text-[#1E3A8A] hover:underline hover:underline-offset-4 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            Developer
          </button>
        </div>
      </div>

      <MaintainerCardModal
        open={maintainerOpen}
        onClose={() => setMaintainerOpen(false)}
      />
    </footer>
  );
}
