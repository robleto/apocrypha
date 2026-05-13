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

      {/* Remove button — always visible on touch, hover-revealed on pointer */}
      {deity && onRemove && (
        <button
          onClick={e => { e.stopPropagation(); onRemove(); }}
          aria-label={`Remove ${deity.name}`}
          className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-void-800 border border-void-600 text-parchment-muted hover:text-parchment focus-visible:text-parchment text-sm leading-none opacity-0 [@media(hover:none)]:opacity-60 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center"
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
          <p className="text-sm font-body italic mb-1"
            style={{ color: seat.accent + 'cc' }}>
            Seating: {seat.role}
          </p>
          <p className="text-sm text-parchment-muted font-body">{seat.desc}</p>
          <p className="text-xs text-parchment-muted/50 font-mono mt-0.5">Classic: {seat.classic}</p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close picker"
          className="text-parchment-muted hover:text-parchment focus-visible:text-parchment p-2 -m-2 shrink-0"
        >
          <X size={18} />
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
          <button
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-parchment-muted hover:text-parchment focus-visible:text-parchment p-1.5"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {!query && (
        <p className="text-sm font-body italic text-parchment-muted/70 mb-3">
          Suggested for this seat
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
        <p className="text-sm font-body italic text-parchment-muted mb-2">
          Your reading · {reading.filledCount} of {reading.totalCount} seats filled
        </p>
        <h2 className="font-display text-3xl text-parchment-light mb-6">{reading.title}</h2>

        {/* Per-seat lines */}
        <div className="space-y-3 mb-6">
          {reading.seatReadings.map(sr => {
            const seat = PANTHEON_SEATS.find(s => s.id === sr.seatId)!;
            return (
              <div key={sr.seatId} className="flex gap-3 items-start">
                <span className="text-sm font-body italic mt-0.5 shrink-0 w-32 text-right"
                  style={{ color: seat.accent + 'cc' }}>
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
            <p className="text-sm font-body italic text-parchment-muted mb-2">The verdict</p>
            <p className="font-body text-base text-parchment leading-relaxed">{reading.overallVerdict}</p>
          </div>
        )}

        {/* Closing */}
        <p className="font-body italic text-parchment-muted text-sm mb-6">
          "{reading.closingLine}"
        </p>

        <button
          onClick={onClear}
          className="text-sm font-body italic text-parchment-muted hover:text-parchment border-b border-transparent hover:border-parchment-muted/40 pb-0.5 transition-colors"
        >
          Clear and start over
        </button>
      </div>
    </div>
  );
}

// ─── Live theology signal ───────────────────────────────────────────────────────

function TheologySignal({
  assignments,
  deityMap,
}: {
  assignments: Record<string, string | null>;
  deityMap: Map<string, Deity>;
}) {
  const filled = Object.values(assignments)
    .filter((s): s is string => !!s)
    .map(slug => deityMap.get(slug))
    .filter((d): d is Deity => !!d);

  if (filled.length === 0) return null;

  const n = filled.length;
  const cosmicCount = filled.filter(d => ['Cosmic', 'Beyond Comprehension'].includes(d.scale)).length;
  const deadCount = filled.filter(d => d.statusNorm === 'Dead').length;
  const evilCount = filled.filter(d => d.alignmentNorm === 'Evil').length;
  const goodCount = filled.filter(d => d.alignmentNorm === 'Good').length;
  const mortalCount = filled.filter(d => ['Ascended Mortal', 'Demigod'].includes(d.tier)).length;

  let headline: string;
  let sub: string;

  if (cosmicCount / n >= 0.5) {
    headline = "Your gods don't know you exist.";
    sub = `${cosmicCount} of ${n} are cosmic or beyond comprehension — vast, impersonal, indifferent.`;
  } else if (deadCount / n >= 0.4) {
    headline = "You're building a memorial.";
    sub = `${deadCount} of your gods are dead. The divine has already departed.`;
  } else if (evilCount / n >= 0.5) {
    headline = "Your gods are not on your side.";
    sub = `${evilCount} of ${n} are evil-aligned. Power without benevolence.`;
  } else if ((goodCount + mortalCount) / n >= 0.6) {
    headline = "Your gods know your name.";
    sub = `${goodCount + mortalCount} of ${n} are good-aligned or ascended from mortality. They remember what it is to be human.`;
  } else {
    headline = "Your theology is unresolved.";
    sub = `Mixed scale, alignment, and status. Fill more seats to find out where you land.`;
  }

  const stats = [
    { label: 'Cosmic / Beyond', count: cosmicCount, color: '#6B5B7B' },
    { label: 'Dead', count: deadCount, color: '#8B7D6B' },
    { label: 'Evil-aligned', count: evilCount, color: '#C0392B' },
    { label: 'Good-aligned', count: goodCount, color: '#D4AF37' },
    { label: 'Ascended mortal', count: mortalCount, color: '#3DCB8E' },
  ].filter(s => s.count > 0);

  return (
    <div>
      <p className="text-sm font-body italic text-parchment-muted mb-3">
        Your theology so far · {n} of 12
      </p>
      <p className="font-display text-xl text-parchment-light leading-tight mb-2">{headline}</p>
      <p className="text-sm text-parchment-muted font-body leading-relaxed mb-4">{sub}</p>
      {stats.length > 0 && (
        <div className="space-y-1.5">
          {stats.map(s => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: s.color }} />
              <span className="text-xs font-mono text-parchment-muted">{s.count} {s.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function PantheonBuilder({ allDeities }: { allDeities: Deity[] }) {
  const { assignments, assign, unassign, clearAll, filledCount, ready } = usePantheonSlots();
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
            The Council of Twelve
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-3 leading-tight">
            Do your gods know you exist?
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-xl leading-relaxed">
            The Greeks had twelve who knew your name — opinions, grudges, favorites.
            Most modern fictional gods don't bother.
            Fill the seats and see which kind of pantheon you actually believe in.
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

          {/* Picker panel — bottom sheet on mobile, sticky side panel on desktop */}
          <div className="lg:col-span-2">
            {activeSeat ? (
              <div
                className="fixed inset-x-3 bottom-3 z-30 h-[80vh] shadow-2xl bg-void-900/95 backdrop-blur-sm
                  lg:sticky lg:left-auto lg:right-auto lg:bottom-auto lg:top-6 lg:z-auto lg:h-[600px] lg:shadow-none lg:bg-void-900/80 lg:backdrop-blur-none
                  border border-void-700/50 rounded-xl p-5 flex flex-col overflow-hidden"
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
                {filledCount > 0 ? (
                  <TheologySignal assignments={assignments} deityMap={deityMap} />
                ) : (
                  <>
                    <p className="font-display text-lg text-parchment-light mb-4">
                      How to seat your council
                    </p>
                    <ol className="space-y-3 font-body text-sm text-parchment-dark leading-relaxed list-none mb-5">
                      <li><span className="text-parchment-muted font-mono mr-2">01</span>Click any seat to fill it</li>
                      <li><span className="text-parchment-muted font-mono mr-2">02</span>Choose from suggested gods or search the archive</li>
                      <li><span className="text-parchment-muted font-mono mr-2">03</span>Fill three or more to receive your reading</li>
                    </ol>
                    <p className="text-xs text-parchment-muted/70 font-body italic leading-relaxed">
                      There are no wrong answers. Some pantheons are funnier than others.
                    </p>
                  </>
                )}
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
