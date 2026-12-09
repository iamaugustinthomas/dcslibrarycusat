import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { ResourceCategory, ResourceLinkItem } from '../types/library';
import { toSafeHref } from '../utils/url';
import { PortalVisualHeader } from './PortalVisualHeader';

interface ResourceDirectoryProps {
  resources: ResourceLinkItem[];
  isAdmin: boolean;
  onAddResource: () => void;
  onEditResource: (resource: ResourceLinkItem) => void;
  onDeleteResource: (resource: ResourceLinkItem) => void;
  onMoveResource: (resourceId: string, direction: 'prev' | 'next') => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CATEGORY_TABS: Array<'All' | ResourceCategory> = [
  'All',
  'CUSAT Portals',
  'E-Journals & Databases',
  'Theses & Repositories',
  'E-Books & Research',
];

export function ResourceDirectory({
  resources,
  isAdmin,
  onAddResource,
  onEditResource,
  onDeleteResource,
  onMoveResource,
}: ResourceDirectoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ResourceCategory>('All');
  const [filterText, setFilterText] = useState('');
  const prefersReducedMotion = useReducedMotion();

  const filteredResources = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return resources.filter((item) => {
      const categoryMatch =
        selectedCategory === 'All' || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q);
      return categoryMatch && textMatch;
    });
  }, [resources, selectedCategory, filterText]);

  const featuredPortal = useMemo(() => {
    if (filterText.trim()) return null;
    return filteredResources.find((item) => item.featured) ?? null;
  }, [filteredResources, filterText]);

  const gridResources = useMemo(() => {
    if (!featuredPortal) return filteredResources;
    return filteredResources.filter((item) => item.id !== featuredPortal.id);
  }, [filteredResources, featuredPortal]);

  const canReorder = isAdmin && selectedCategory === 'All' && !filterText.trim();

  return (
    <section id="resources" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
        className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#1E3A8A]">
            Digital Resources &amp; E-Portal Directory
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            University Portals, Journals &amp; Repositories
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Direct gateways to CUSAT catalogs, subscribed e-journal consortia, national
            thesis repositories, and academic e-book collections.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onAddResource}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172554] md:self-auto whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Resource Portal
          </button>
        )}
      </motion.div>

      {/* Filter Bar */}
      <div className="mt-8 flex flex-col gap-4 border-y border-slate-200 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter resources by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab)}
                className={`relative rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                  active ? 'text-[#0F172A]' : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : 'resource-category-tab'}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-white shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  {tab === 'All' ? `All Portals (${resources.length})` : tab}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter portals by name..."
            aria-label="Filter portals by name or keyword"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
          />
        </div>
      </div>

      {/* Featured Main University Library Portal */}
      {featuredPortal && (
        <motion.article
          key={`featured-${selectedCategory}-${featuredPortal.id}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="group mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-300 hover:border-slate-300 hover:shadow-[0_12px_32px_rgba(15,23,42,0.06)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
            <div className="relative lg:col-span-5">
              <PortalVisualHeader resource={featuredPortal} tall />
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onEditResource(featuredPortal)}
                  className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#1E3A8A] hover:text-white"
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Change Image
                </button>
              )}
            </div>
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span className="text-[#1E3A8A]">{featuredPortal.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Main University Library Portal</span>
                </div>

                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                  {featuredPortal.title}
                </h3>

                <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
                  {featuredPortal.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <a
                  href={toSafeHref(featuredPortal.url, 'http://library.cusat.ac.in/')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172554] whitespace-nowrap"
                >
                  <span>Open Portal</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                {isAdmin && (
                  <AdminCardControls
                    resource={featuredPortal}
                    canReorder={canReorder}
                    isFirst={resources[0]?.id === featuredPortal.id}
                    isLast={resources[resources.length - 1]?.id === featuredPortal.id}
                    onEdit={() => onEditResource(featuredPortal)}
                    onDelete={() => onDeleteResource(featuredPortal)}
                    onMovePrev={() => onMoveResource(featuredPortal.id, 'prev')}
                    onMoveNext={() => onMoveResource(featuredPortal.id, 'next')}
                  />
                )}
              </div>
            </div>
          </div>
        </motion.article>
      )}

      {/* Visual Resource Cards Grid */}
      {filteredResources.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl font-medium text-[#0F172A]">
            No matching portals found
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Try clearing your filter keyword or switching to All Portals.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setFilterText('');
            }}
            className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          key={selectedCategory}
          className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {gridResources.map((resource, idx) => {
            const globalIndex = resources.findIndex((r) => r.id === resource.id);
            return (
              <motion.article
                key={resource.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min((idx % 3) * 0.055, 0.18),
                  ease: EASE_OUT_EXPO,
                }}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)]"
              >
                <div className="relative">
                  <PortalVisualHeader resource={resource} />
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onEditResource(resource)}
                      className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#1E3A8A] hover:text-white"
                    >
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Change Image
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-medium text-[#1E3A8A]">{resource.category}</p>

                  <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#0F172A]">
                    {resource.title}
                  </h3>

                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate-600 line-clamp-2">
                    {resource.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <a
                      href={toSafeHref(resource.url, '#')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white whitespace-nowrap"
                    >
                      <span>Open Portal</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    {isAdmin && (
                      <AdminCardControls
                        resource={resource}
                        canReorder={canReorder}
                        isFirst={globalIndex <= 0}
                        isLast={globalIndex >= resources.length - 1}
                        onEdit={() => onEditResource(resource)}
                        onDelete={() => onDeleteResource(resource)}
                        onMovePrev={() => onMoveResource(resource.id, 'prev')}
                        onMoveNext={() => onMoveResource(resource.id, 'next')}
                      />
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface AdminCardControlsProps {
  resource: ResourceLinkItem;
  canReorder: boolean;
  isFirst: boolean;
  isLast: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onMovePrev: () => void;
  onMoveNext: () => void;
}

function AdminCardControls({
  resource,
  canReorder,
  isFirst,
  isLast,
  onEdit,
  onDelete,
  onMovePrev,
  onMoveNext,
}: AdminCardControlsProps) {
  return (
    <div className="flex items-center gap-1">
      {canReorder && (
        <>
          <button
            type="button"
            disabled={isFirst}
            onClick={onMovePrev}
            aria-label={`Move ${resource.title} earlier`}
            title="Move earlier"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-35"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={onMoveNext}
            aria-label={`Move ${resource.title} later`}
            title="Move later"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-35"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </>
      )}
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${resource.title}`}
        title="Edit portal"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${resource.title}`}
        title="Delete portal"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
