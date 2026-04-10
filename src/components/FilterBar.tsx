'use client';

import { Search, X, SlidersHorizontal } from 'lucide-react';
import type { FilterState } from '@/lib/types';
import { useState } from 'react';

const ALIGNMENTS = ['Good', 'Evil', 'Neutral', 'Ambiguous', 'Unknown'];

const TIER_GROUPS = [
  { value: 'Supreme', label: 'Supreme (Elder God, Great Old One...)' },
  { value: 'Cosmic', label: 'Cosmic (Primordial, Cosmic Entity)' },
  { value: 'God', label: 'God (God, Goddess)' },
  { value: 'Lesser', label: 'Lesser (Demigod, Minor God, Spirit)' },
  { value: 'Other', label: 'Other (Fallen, False, Self-Proclaimed...)' },
];

const STATUSES = ['Active', 'Dormant', 'Dead', 'Imprisoned', 'Departed', 'Unknown'];

const SORT_OPTIONS = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'year', label: 'Year Introduced' },
  { value: 'franchise', label: 'Franchise (A–Z)' },
  { value: 'tier', label: 'Tier' },
];

interface Props {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  franchises: string[];
  genres: string[];
  totalCount: number;
  filteredCount: number;
}

export default function FilterBar({
  filters,
  onFilterChange,
  franchises,
  genres,
  totalCount,
  filteredCount,
}: Props) {
  const [showFilters, setShowFilters] = useState(false);
  const hasActiveFilters =
    filters.alignment || filters.tierGroup || filters.franchise || filters.genre || filters.status;

  const clearAll = () => {
    onFilterChange({
      search: '',
      alignment: '',
      tierGroup: '',
      franchise: '',
      genre: '',
      status: '',
      sortBy: 'name',
    });
  };

  const selectClass =
    'bg-void-800 border border-void-600 text-parchment text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-parchment-muted/60 transition-colors cursor-pointer hover:border-parchment-muted/40 appearance-none';

  return (
    <div className="mb-8 space-y-4">
      {/* Search + toggle */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1 max-w-xl">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-muted pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search by name, franchise, domain, or tag…"
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="w-full bg-void-800 border border-void-600 text-parchment placeholder-parchment-muted/50 text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-parchment-muted/60 transition-colors"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-parchment-muted hover:text-parchment"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(v => !v)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-colors ${
            showFilters || hasActiveFilters
              ? 'bg-void-700 border-parchment-muted/40 text-parchment'
              : 'bg-void-800 border-void-600 text-parchment-muted hover:text-parchment hover:border-parchment-muted/40'
          }`}
        >
          <SlidersHorizontal size={15} />
          Filters
          {hasActiveFilters && (
            <span className="w-1.5 h-1.5 rounded-full bg-divine" />
          )}
        </button>

        <div className="hidden sm:flex items-center gap-2">
          <select
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as FilterState['sortBy'] })}
            className={selectClass}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-4 bg-void-900/60 rounded-xl border border-void-700/50">
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-widest text-parchment-muted font-mono">Alignment</label>
            <select
              value={filters.alignment}
              onChange={(e) => onFilterChange({ alignment: e.target.value })}
              className={selectClass}
            >
              <option value="">All</option>
              {ALIGNMENTS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-widest text-parchment-muted font-mono">Tier</label>
            <select
              value={filters.tierGroup}
              onChange={(e) => onFilterChange({ tierGroup: e.target.value })}
              className={selectClass}
            >
              <option value="">All Tiers</option>
              {TIER_GROUPS.map(t => <option key={t.value} value={t.value}>{t.value}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-widest text-parchment-muted font-mono">Status</label>
            <select
              value={filters.status}
              onChange={(e) => onFilterChange({ status: e.target.value })}
              className={selectClass}
            >
              <option value="">All</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-widest text-parchment-muted font-mono">Genre</label>
            <select
              value={filters.genre}
              onChange={(e) => onFilterChange({ genre: e.target.value })}
              className={selectClass}
            >
              <option value="">All Genres</option>
              {genres.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-widest text-parchment-muted font-mono">Franchise</label>
            <select
              value={filters.franchise}
              onChange={(e) => onFilterChange({ franchise: e.target.value })}
              className={selectClass}
            >
              <option value="">All Franchises</option>
              {franchises.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* Result count + clear */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-parchment-muted">
          Showing{' '}
          <span className="text-parchment font-medium">{filteredCount}</span>
          {filteredCount !== totalCount && (
            <span> of <span className="text-parchment-dark">{totalCount}</span></span>
          )}{' '}
          {filteredCount === 1 ? 'entity' : 'entities'}
        </p>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-parchment-muted hover:text-parchment transition-colors flex items-center gap-1"
          >
            <X size={12} />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
