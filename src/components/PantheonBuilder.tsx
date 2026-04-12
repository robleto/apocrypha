'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import type { Deity } from '@/lib/types';
import { PANTHEON_SEATS, domainMatchScore } from '@/lib/pantheonSeats';
import { usePantheonSlots } from '@/hooks/usePantheonSlots';
import { generateSlotReading } from '@/lib/slotReading';
import DeitySignil from './DeitySignil';

const ALIGNMENT_HEX: Record<string, string> = {
  Good: '#D4AF37', Evil: '#C0392B', Neutral: '#3B82C4',
  Ambiguous: '#9333EA', Unknown: '#8B7D6B',
};

// ─── Slot card ─────────────────────────────────────────────────────────────────

function SlotCard({
  seat,
  deity,
  active,
  onClick,
  onRemove,
}: {
  seat: typeof PANTHEON_SEATS[0];
  deity: Deity | null;
  active: boolean;
  onClick: () => void;
  onRemove?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col items-center gap-2 p-3 rounded-xl text-left w-full transition-all"
      style={{
        background: active
          ? `rgba(${seat.accent === '#D4AF37' ? '212,175,55' : '255,255,255'},0.05)`
          : 'rgba(12,8,18,0.7)',
        border: `1px solid ${active ? seat.accent + '60' : (deity ? seat.accent + '30' : 'rgba(255,255,255,0.08)')}`,
        boxShadow: active ? `0 0 20px ${seat.accent}15` : 'none',
      }}
    >
      {/* Role label */}
      <p className="text-xs font-mono uppercase tracking-widest text-center leading-tight"
        style={{ color: deity ? seat.accent + 'cc' : 'rgba(139,125,107,0.7)' }}>
        {seat.role}
      </p>

      {/* Sigil or empty ring */}
      <div className="w-14 h-14 flex items-center justify-center">
        {deity ? (
          <DeitySignil deity={deity} size={56} />
        ) : (
          <svg width="56" height="56" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="40" fill="none"
              stroke={seat.accent} strokeWidth="1" strokeOpacity="0.2"
              strokeDasharray="4 4" />
            <circle cx="50" cy="50" r="8" fill="none"
              stroke={seat.accent} strokeWidth="1" strokeOpacity="0.2" />
          </svg>
        )}
      </div>

      {/* Name or unassigned */}
      {deity ? (
        <p className="font-display text-xs text-parchment-light text-center leading-tight line-clamp-2 w-full">
          {deity.name}
        </p>
      ) : (
        <p className="text-xs text-parchment-muted/40 font-mono text-center">
          Classic: {seat.classic}
        </p>
      )}

      {/* Remove button */}
      {deity && onRemove && (
        <button
          onClick={e => { e.stopPropagation(); onRemove(); }}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-void-800 border border-void-600 text-parchment-muted hover:text-parchment text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
          title={`Remove ${deity.name}`}
        >×</button>
      )}
    </button>
  );
}

// ─── Deity picker (shown when a slot is selected) ──────────────────────────────

function SlotPicker({
  seat,
  allDeities,
  currentSlug,
  onPick,
  onClose,
}: {
  seat: typeof PANTHEON_SEATS[0];
  allDeities: Deity[];
  currentSlug: string | null;
  onPick: (slug: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');

  const suggestions = useMemo(() => {
    return allDeities
      .map(d => ({ d, score: domainMatchScore(d.domain, seat) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ d }) => d)
      .slice(0, 12);
  }, [allDeities, seat]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return allDeities
      .filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.franchise.toLowerCase().includes(q) ||
        d.domain.toLowerCase().includes(q) ||
        d.tags.some(t => t.includes(q))
      )
      .slice(0, 20);
  }, [allDeities, query]);

  const displayed = query.trim() ? searchResults : suggestions;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest mb-1"
            style={{ color: seat.accent + 'aa' }}>
            Filling: {seat.role}
          </p>
          <p className="text-sm text-parchment-muted font-body italic">{seat.desc}</p>
          <p className="text-xs text-parchment-muted/50 font-mono mt-0.5">Classic: {seat.classic}</p>
        </div>
        <button onClick={onClose} className="text-parchment-muted hover:text-parchment mt-0.5 shrink-0">
          <X size={16} />
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-muted pointer-events-none" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by name, franchise, domain…"
          className="w-full bg-void-800 border border-void-600 text-parchment placeholder-parchment-muted/40 text-sm rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-parchment-muted/40 transition-colors"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-parchment-muted hover:text-parchment">
            <X size={12} />
          </button>
        )}
      </div>

      {!query && (
        <p className="text-xs font-mono uppercase tracking-wider text-parchment-muted/60 mb-3">
          Suggested for this role
        </p>
      )}

      {/* Stacked list of picks */}
      <div className="overflow-y-auto flex-1 -mx-1">
        {displayed.length === 0 && (
          <p className="text-sm text-parchment-muted italic font-body text-center py-8">
            No matches. Try a different search.
          </p>
        )}
        <div className="flex flex-col gap-1.5 px-1 pb-2">
          {displayed.map(d => {
            const color = ALIGNMENT_HEX[d.alignmentNorm] ?? ALIGNMENT_HEX.Unknown;
            const isSelected = d.slug === currentSlug;
            return (
              <button
                key={d.slug}
                onClick={() => onPick(d.slug)}
                className="flex items-center gap-3 p-3 rounded-lg text-left w-full transition-all hover:bg-void-700/40"
                style={{
                  border: `1px solid ${isSelected ? color + '60' : color + '15'}`,
                  background: isSelected ? color + '0d' : 'rgba(12,8,18,0.5)',
                }}
              >
                <div className="shrink-0">
                  <DeitySignil deity={d} size={44} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-0.5">
                    <p className="font-display text-sm text-parchment-light leading-tight truncate">
                      {d.name}
                    </p>
                    {isSelected && (
                      <span className="text-xs font-mono shrink-0" style={{ color }}>✓</span>
                    )}
                  </div>
                  <p className="text-xs font-mono truncate" style={{ color: color + '80' }}>
                    {d.franchise}
                  </p>
                  {d.description && (
                    <p className="text-xs text-parchment-muted/70 font-body leading-snug mt-1 line-clamp-2">
                      {d.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Reading panel ─────────────────────────────────────────────────────────────

function ReadingPanel({
  assignments,
  allDeities,
  onClear,
}: {
  assignments: Record<string, string | null>;
  allDeities: Deity[];
  onClear: () => void;
}) {
  const reading = useMemo(
    () => generateSlotReading(assignments, PANTHEON_SEATS, allDeities),
    [assignments, allDeities]
  );

  if (reading.filledCount === 0) return null;

  return (
    <div className="mt-8 border-t border-void-700/40 pt-8">
      <div className="max-w-2xl">
        <p className="text-xs font-mono uppercase tracking-[0.25em] text-parchment-muted mb-2">
          Your Reading · {reading.filledCount} of {reading.totalCount} seats filled
        </p>
        <h2 className="font-display text-3xl text-parchment-light mb-6">{reading.title}</h2>

        {/* Per-seat lines */}
        <div className="space-y-3 mb-6">
          {reading.seatReadings.map(sr => {
            const seat = PANTHEON_SEATS.find(s => s.id === sr.seatId)!;
            return (
              <div key={sr.seatId} className="flex gap-3 items-start">
                <span className="text-xs font-mono uppercase tracking-widest mt-0.5 shrink-0 w-28 text-right"
                  style={{ color: seat.accent + 'aa' }}>
                  {sr.role}
                </span>
                <p className="font-body text-sm text-parchment leading-relaxed">{sr.line}</p>
              </div>
            );
          })}
        </div>

        {/* Overall verdict */}
        {reading.filledCount >= 3 && (
          <div className="bg-void-900/60 border border-void-700/40 rounded-xl p-5 mb-6">
            <p className="text-xs font-mono uppercase tracking-widest text-parchment-muted mb-2">Overall</p>
            <p className="font-body text-base text-parchment leading-relaxed">{reading.overallVerdict}</p>
          </div>
        )}

        {/* Closing */}
        <p className="font-body italic text-parchment-muted text-sm mb-6">
          "{reading.closingLine}"
        </p>

        <button
          onClick={onClear}
          className="text-xs font-mono uppercase tracking-widest text-parchment-muted hover:text-parchment border-b border-transparent hover:border-parchment-muted/40 pb-0.5 transition-colors"
        >
          Clear Pantheon
        </button>
      </div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function PantheonBuilder({ allDeities }: { allDeities: Deity[] }) {
  const { assignments, assign, unassign, clearAll, ready } = usePantheonSlots();
  const [activeSeatId, setActiveSeatId] = useState<string | null>(null);

  const deityMap = useMemo(() => new Map(allDeities.map(d => [d.slug, d])), [allDeities]);
  const activeSeat = PANTHEON_SEATS.find(s => s.id === activeSeatId) ?? null;

  if (!ready) return null;

  const handleSlotClick = (seatId: string) => {
    setActiveSeatId(prev => prev === seatId ? null : seatId);
  };

  const handlePick = (slug: string) => {
    if (activeSeatId) {
      assign(activeSeatId, slug);
      setActiveSeatId(null);
    }
  };

  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">

        {/* Back nav */}
        <div className="mb-10">
          <Link href="/" className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase">
            ← Return to Archive
          </Link>
        </div>

        {/* Header */}
        <header className="mb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
            Your Assembly
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-3 leading-tight">
            The Council of Twelve
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-xl leading-relaxed">
            The Greek and Roman pantheons had twelve seats. Each role carries a question.
            Fill them from the archive — the classics, their reinventions, or something entirely different.
          </p>
        </header>

        <div className="divider-divine mb-8 max-w-sm" />

        {/* Two-panel layout: slots + picker */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Slot grid — always visible */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {PANTHEON_SEATS.map(seat => (
                <SlotCard
                  key={seat.id}
                  seat={seat}
                  deity={assignments[seat.id] ? (deityMap.get(assignments[seat.id]!) ?? null) : null}
                  active={activeSeatId === seat.id}
                  onClick={() => handleSlotClick(seat.id)}
                  onRemove={assignments[seat.id] ? () => unassign(seat.id) : undefined}
                />
              ))}
            </div>
          </div>

          {/* Picker panel — appears when a slot is selected */}
          <div className="lg:col-span-2">
            {activeSeat ? (
              <div className="sticky top-6 bg-void-900/80 border border-void-700/50 rounded-xl p-5 h-[600px] flex flex-col"
                style={{ borderColor: activeSeat.accent + '30' }}>
                <SlotPicker
                  seat={activeSeat}
                  allDeities={allDeities}
                  currentSlug={assignments[activeSeat.id] ?? null}
                  onPick={handlePick}
                  onClose={() => setActiveSeatId(null)}
                />
              </div>
            ) : (
              <div className="sticky top-6 rounded-xl border border-void-700/30 p-6 bg-void-900/40">
                <p className="text-xs font-mono uppercase tracking-widest text-parchment-muted mb-3">How it works</p>
                <ol className="space-y-3 font-body text-sm text-parchment-dark leading-relaxed list-none">
                  <li><span className="text-parchment-muted font-mono mr-2">01</span>Click any seat to fill it</li>
                  <li><span className="text-parchment-muted font-mono mr-2">02</span>Choose from suggested gods or search the full archive</li>
                  <li><span className="text-parchment-muted font-mono mr-2">03</span>Fill three or more to receive your reading</li>
                  <li><span className="text-parchment-muted font-mono mr-2">04</span>Replace any god at any time</li>
                </ol>
                <div className="divider-divine mt-5 mb-4" />
                <p className="text-xs text-parchment-muted/50 font-body italic leading-relaxed">
                  Each seat carries the shadow of the classical god it replaces.
                  Your choices are read in that context.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Reading — inline, below the grid */}
        <ReadingPanel
          assignments={assignments}
          allDeities={allDeities}
          onClear={clearAll}
        />
      </div>
    </div>
  );
}
