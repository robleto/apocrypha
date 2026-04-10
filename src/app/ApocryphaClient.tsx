'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { Deity, FilterState } from '@/lib/types';
import { TIER_GROUPS } from '@/lib/types';
import { usePantheon } from '@/hooks/usePantheon';
import StarField from '@/components/StarField';
import FilterBar from '@/components/FilterBar';
import DeityCard from '@/components/DeityCard';
import DeityModal from '@/components/DeityModal';
import FeaturedDeity from '@/components/FeaturedDeity';
import PantheonTray from '@/components/PantheonTray';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  alignment: '',
  tierGroup: '',
  franchise: '',
  genre: '',
  status: '',
  sortBy: 'name',
};

const SORT_FNS: Record<FilterState['sortBy'], (a: Deity, b: Deity) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  year: (a, b) => (a.yearIntroduced || '9999').localeCompare(b.yearIntroduced || '9999'),
  franchise: (a, b) => a.franchise.localeCompare(b.franchise),
  tier: (a, b) => a.tier.localeCompare(b.tier),
};

export default function ApocryphaClient({
  deities,
  franchises,
  genres,
  featuredPool,
}: {
  deities: Deity[];
  franchises: string[];
  genres: string[];
  featuredPool: Deity[];
}) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<Deity | null>(null);
  const pantheon = usePantheon();

  const filtered = useMemo(() => {
    let result = deities;
    const q = filters.search.toLowerCase();

    if (q) {
      result = result.filter(
        d =>
          d.name.toLowerCase().includes(q) ||
          d.franchise.toLowerCase().includes(q) ||
          d.domain.toLowerCase().includes(q) ||
          d.aliases.toLowerCase().includes(q) ||
          d.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (filters.alignment) {
      result = result.filter(d => d.alignmentNorm === filters.alignment);
    }

    if (filters.tierGroup) {
      const tiers = TIER_GROUPS[filters.tierGroup] ?? [];
      result = result.filter(d => tiers.includes(d.tier));
    }

    if (filters.franchise) {
      result = result.filter(d => d.franchise === filters.franchise);
    }

    if (filters.genre) {
      result = result.filter(d => d.primaryGenre === filters.genre);
    }

    if (filters.status) {
      result = result.filter(d => d.statusNorm === filters.status);
    }

    return [...result].sort(SORT_FNS[filters.sortBy]);
  }, [deities, filters]);

  const handleFilterChange = (partial: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...partial }));
  };

  return (
    <div className="relative min-h-screen bg-void-gradient">
      <StarField />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <header className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-4">
            The Archive of Fictional Deities
          </p>
          <h1 className="font-display text-5xl sm:text-7xl shimmer-text mb-4 leading-none">
            The Apocrypha
          </h1>
          <p className="text-parchment-dark font-body text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            A compendium of gods, cosmic entities, and divine beings from across all fiction —
            literature, film, games, and mythology.
          </p>
          <div className="flex flex-wrap justify-center gap-6 mt-6 mb-2">
            {[
              { href: '/timeline',   label: 'Divine Timeline' },
              { href: '/rankings',   label: 'Power Rankings' },
              { href: '/contrast',   label: 'Then & Now' },
              { href: '/archetypes', label: 'Archetypes' },
            ].map(({ href, label }) => (
              <Link key={href} href={href} className="text-xs font-mono uppercase tracking-widest text-parchment-muted hover:text-parchment transition-colors border-b border-transparent hover:border-parchment-muted/40 pb-0.5">
                {label}
              </Link>
            ))}
          </div>
          <div className="divider-divine mt-6 mx-auto max-w-md" />
        </header>

        {/* Featured */}
        <FeaturedDeity pool={featuredPool} />

        {/* Filters */}
        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          franchises={franchises}
          genres={genres}
          totalCount={deities.length}
          filteredCount={filtered.length}
        />

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-parchment-muted font-body text-xl italic">
              No entities match your search.
            </p>
            <button
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="mt-4 text-sm text-parchment-muted hover:text-parchment transition-colors font-mono"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-24">
            {filtered.map(deity => (
              <DeityCard
                key={deity.slug}
                deity={deity}
                onClick={() => setSelected(deity)}
                collected={pantheon.has(deity.slug)}
                onToggleCollect={e => { e.stopPropagation(); pantheon.toggle(deity.slug); }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {selected && (
        <DeityModal deity={selected} onClose={() => setSelected(null)} />
      )}

      {/* Pantheon tray */}
      <PantheonTray
        count={pantheon.count}
        deities={deities.filter(d => pantheon.has(d.slug))}
        onClear={pantheon.clear}
      />
    </div>
  );
}
