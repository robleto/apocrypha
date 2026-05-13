'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Swords } from 'lucide-react';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import type { ScoredDeity } from '@/lib/scoring';
import type { Deity } from '@/lib/types';
import { TIER_GROUPS } from '@/lib/types';
import DeityModal from './DeityModal';
import { usePantheonSlots } from '@/hooks/usePantheonSlots';

const ALIGNMENT_COLOR: Record<string, string> = {
  Good:      '#D4AF37',
  Evil:      '#C0392B',
  Neutral:   '#3B82C4',
  Ambiguous: '#9333EA',
  Unknown:   '#8B7D6B',
};

type View = 'leaderboard' | 'scatter';
type Lens = 'feared' | 'famous' | 'mismatch';
type Alignment = '' | 'Good' | 'Evil' | 'Neutral' | 'Ambiguous';
type TierGroupKey = '' | 'Supreme' | 'Cosmic' | 'God' | 'Lesser' | 'Other';

const LENSES: { id: Lens; label: string; hint: string }[] = [
  { id: 'feared',   label: 'Most Feared',      hint: 'sorted by raw power' },
  { id: 'famous',   label: 'Most Famous',      hint: 'sorted by cultural weight' },
  { id: 'mismatch', label: 'Biggest Mismatch', hint: 'fame and power diverge most' },
];

function gap(d: ScoredDeity): number {
  return d.powerScore - d.notorietyScore;
}

// ─── Mismatch callout ─────────────────────────────────────────────────────────

function MismatchCallout({
  powerful,
  famous,
}: {
  powerful: ScoredDeity | undefined;
  famous: ScoredDeity | undefined;
}) {
  if (!powerful && !famous) return null;
  return (
    <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-3">
      {powerful && (
        <div className="rounded-xl border border-infernal/30 bg-void-900/60 p-5">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-infernal-light/80 mb-2">
            Power without fame
          </p>
          <p className="font-display text-xl text-parchment-light leading-tight mb-1">
            {powerful.name}
          </p>
          <p className="text-xs text-parchment-muted italic font-body mb-3">{powerful.franchise}</p>
          <p className="font-body text-sm text-parchment-dark leading-relaxed">
            Power <span className="text-infernal-light font-mono">{powerful.powerScore}</span>,
            {' '}notoriety <span className="text-divine font-mono">{powerful.notorietyScore}</span>.
            Feared by everyone who reads them. Almost no one has heard the name.
          </p>
        </div>
      )}
      {famous && (
        <div className="rounded-xl border border-divine/30 bg-void-900/60 p-5">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-divine/80 mb-2">
            Fame without power
          </p>
          <p className="font-display text-xl text-parchment-light leading-tight mb-1">
            {famous.name}
          </p>
          <p className="text-xs text-parchment-muted italic font-body mb-3">{famous.franchise}</p>
          <p className="font-body text-sm text-parchment-dark leading-relaxed">
            Notoriety <span className="text-divine font-mono">{famous.notorietyScore}</span>,
            {' '}power <span className="text-infernal-light font-mono">{famous.powerScore}</span>.
            Everyone has heard the name. Most gods on this list could take them.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Chip controls ────────────────────────────────────────────────────────────

function Chip({
  active,
  onClick,
  children,
  accent,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs font-mono rounded-full border transition-colors ${
        active
          ? 'bg-void-700 text-parchment border-parchment-muted/40'
          : 'bg-void-900/50 text-parchment-muted border-void-700/60 hover:text-parchment hover:border-parchment-muted/30'
      }`}
      style={active && accent ? { borderColor: accent + '70', color: accent } : undefined}
    >
      {children}
    </button>
  );
}

// ─── Quadrant labels overlay ──────────────────────────────────────────────────

function QuadrantLabels() {
  // Positioned in absolute corners of the chart area
  const labels = [
    { pos: 'top-12 right-6 text-right',   title: 'The Pantheon',         sub: 'famous & feared' },
    { pos: 'top-12 left-14 text-left',     title: 'Feared but Forgotten', sub: 'power without fame' },
    { pos: 'bottom-10 right-6 text-right', title: 'Famous but Frail',     sub: 'fame without power' },
    { pos: 'bottom-10 left-14 text-left',   title: 'Lost to Myth',         sub: 'neither' },
  ];
  return (
    <>
      {labels.map(l => (
        <div key={l.title} className={`absolute ${l.pos} pointer-events-none select-none`}>
          <p className="font-display text-sm text-parchment-dark/70 leading-tight">{l.title}</p>
          <p className="font-body italic text-xs text-parchment-muted/60">{l.sub}</p>
        </div>
      ))}
    </>
  );
}

// ─── Custom scatter dot factory ───────────────────────────────────────────────

function makeScatterDot(opts: {
  pantheonSlugs: Set<string>;
  dimmedSlugs: Set<string>;
  onPick: (d: ScoredDeity) => void;
}) {
  const { pantheonSlugs, dimmedSlugs, onPick } = opts;
  return function ScatterDot(props: { cx?: number; cy?: number; payload?: ScoredDeity }) {
    const { cx = 0, cy = 0, payload } = props;
    if (!payload) return null;
    const color = ALIGNMENT_COLOR[payload.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
    const isInPantheon = pantheonSlugs.has(payload.slug);
    const isDimmed = dimmedSlugs.has(payload.slug);

    if (isInPantheon) {
      return (
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => onPick(payload)}
          opacity={isDimmed ? 0.5 : 1}
        >
          <circle cx={cx} cy={cy} r={10} fill="none" stroke={color} strokeWidth={1.5} strokeOpacity={0.9} />
          <circle cx={cx} cy={cy} r={5.5} fill={color} fillOpacity={0.95} stroke={color} strokeWidth={1} />
        </g>
      );
    }
    return (
      <circle
        cx={cx} cy={cy} r={4}
        fill={color}
        fillOpacity={isDimmed ? 0.12 : 0.75}
        stroke={color} strokeWidth={1}
        strokeOpacity={isDimmed ? 0.1 : 0.4}
        style={{ cursor: 'pointer' }}
        onClick={() => onPick(payload)}
      />
    );
  };
}

// ─── Scatter tooltip ──────────────────────────────────────────────────────────

function ScatterTooltipContent({ active, payload }: {
  active?: boolean;
  payload?: { payload: ScoredDeity }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const color = ALIGNMENT_COLOR[d.alignmentNorm];
  return (
    <div className="bg-void-800 border border-void-600 rounded-lg p-4 shadow-xl max-w-[220px]">
      <p className="font-display text-base leading-tight mb-0.5" style={{ color }}>{d.name}</p>
      <p className="text-xs text-parchment-muted italic font-body mb-3">{d.franchise}</p>
      <div className="space-y-1 font-mono text-xs">
        <div className="flex justify-between gap-4">
          <span className="text-parchment-muted">Power</span>
          <span className="text-parchment">{d.powerScore}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-parchment-muted">Notoriety</span>
          <span className="text-parchment">{d.notorietyScore}</span>
        </div>
        <div className="flex justify-between gap-4 pt-1 border-t border-void-600">
          <span className="text-parchment-muted">Combined</span>
          <span style={{ color }}>{d.combinedScore}</span>
        </div>
      </div>
      <p className="text-xs text-parchment-muted font-body mt-2 italic">click to open · {d.tier} · {d.scale}</p>
    </div>
  );
}

// ─── Leaderboard row ──────────────────────────────────────────────────────────

function LeaderboardRow({
  d,
  rank,
  lens,
  isInPantheon,
  onClick,
}: {
  d: ScoredDeity;
  rank: number;
  lens: Lens;
  isInPantheon: boolean;
  onClick: () => void;
}) {
  const color = ALIGNMENT_COLOR[d.alignmentNorm];
  const g = gap(d);
  const absGap = Math.abs(g);

  // Right-side stat varies by lens
  let rightStat: { value: string | number; label: string; color: string };
  if (lens === 'feared') {
    rightStat = { value: d.powerScore, label: 'power', color: '#C0392B' };
  } else if (lens === 'famous') {
    rightStat = { value: d.notorietyScore, label: 'notoriety', color: '#D4AF37' };
  } else {
    rightStat = {
      value: (g >= 0 ? '+' : '−') + absGap,
      label: g >= 0 ? 'feared, not famous' : 'famous, not feared',
      color: g >= 0 ? '#C0392B' : '#D4AF37',
    };
  }

  return (
    <div
      onClick={onClick}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${d.name}`}
      className="group block w-full text-left bg-void-900/60 border border-void-700/40 rounded-lg p-4 hover:border-void-600/80 hover:bg-void-900/80 focus-visible:border-parchment-muted/50 transition-colors cursor-pointer relative"
      style={isInPantheon ? { borderColor: color + '55', boxShadow: `inset 3px 0 0 0 ${color}` } : undefined}
    >
      <div className="flex items-start gap-4">
        <span className="font-mono text-lg text-parchment-muted w-8 shrink-0 text-right pt-0.5">
          {rank}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-3 mb-2 flex-wrap">
            <span className="font-display text-base text-parchment-light">{d.name}</span>
            <span className="text-xs text-parchment-muted italic font-body truncate">{d.franchise}</span>
            <span className="text-xs font-mono shrink-0" style={{ color }}>{d.tier}</span>
            {isInPantheon && (
              <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded shrink-0"
                style={{ color, background: color + '15', border: `1px solid ${color}40` }}>
                Your Council
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 mb-1.5">
            <span className="text-xs font-mono text-parchment-muted w-20 shrink-0">Notoriety</span>
            <div className="flex-1 bg-void-700/60 rounded-full h-2 overflow-hidden">
              <div
                className="h-full rounded-full bg-divine transition-all"
                style={{ width: `${d.notorietyScore}%` }}
              />
            </div>
            <span className="text-xs font-mono text-divine w-8 text-right">{d.notorietyScore}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-parchment-muted w-20 shrink-0">Power</span>
            <div className="flex-1 bg-void-700/60 rounded-full h-2 overflow-hidden">
              <div
                className="h-full rounded-full bg-infernal-light transition-all"
                style={{ width: `${d.powerScore}%` }}
              />
            </div>
            <span className="text-xs font-mono text-infernal-light w-8 text-right">{d.powerScore}</span>
          </div>
        </div>

        <div className="text-right shrink-0 w-24 flex flex-col items-end gap-2">
          <div>
            <span className="font-display text-2xl block leading-none" style={{ color: rightStat.color }}>
              {rightStat.value}
            </span>
            <p className="text-[10px] font-mono uppercase tracking-wider text-parchment-muted mt-1 leading-tight">
              {rightStat.label}
            </p>
          </div>
          <Link
            href={`/versus?challenger=${d.slug}`}
            onClick={e => e.stopPropagation()}
            aria-label={`Battle ${d.name}`}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono uppercase tracking-widest border border-divine/30 text-divine/70 hover:text-divine hover:border-divine/60 hover:bg-divine/5 transition-colors opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-80"
          >
            <Swords size={10} /> Battle
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function PowerRankings({ scored }: { scored: ScoredDeity[] }) {
  const [view, setView] = useState<View>('leaderboard');
  const [lens, setLens] = useState<Lens>('feared');
  const [alignment, setAlignment] = useState<Alignment>('');
  const [tierGroup, setTierGroup] = useState<TierGroupKey>('');
  const [selected, setSelected] = useState<Deity | null>(null);

  const { assignments, filledCount } = usePantheonSlots();
  const pantheonSlugs = useMemo(
    () => new Set(Object.values(assignments).filter((s): s is string => !!s)),
    [assignments]
  );

  // Mismatch callouts — always derived from the full set, not the filtered one.
  const mismatches = useMemo(() => {
    const sortedByGap = [...scored].sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a)));
    const powerful = sortedByGap.find(d => gap(d) > 0);
    const famous = sortedByGap.find(d => gap(d) < 0);
    return { powerful, famous };
  }, [scored]);

  // Apply filters
  const matchesFilters = (d: ScoredDeity) => {
    if (alignment && d.alignmentNorm !== alignment) return false;
    if (tierGroup && !(TIER_GROUPS[tierGroup] ?? []).includes(d.tier)) return false;
    return true;
  };
  const filtered = useMemo(() => scored.filter(matchesFilters), [scored, alignment, tierGroup]);

  // Sort filtered list by current lens
  const sorted = useMemo(() => {
    const copy = [...filtered];
    if (lens === 'feared') copy.sort((a, b) => b.powerScore - a.powerScore);
    else if (lens === 'famous') copy.sort((a, b) => b.notorietyScore - a.notorietyScore);
    else copy.sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a)));
    return copy;
  }, [filtered, lens]);

  const top20 = sorted.slice(0, 20);

  // Pantheon averages (across user's picks, no filter)
  const councilStats = useMemo(() => {
    if (filledCount === 0) return null;
    const picks = scored.filter(d => pantheonSlugs.has(d.slug));
    if (picks.length === 0) return null;
    const avgPower = Math.round(picks.reduce((s, d) => s + d.powerScore, 0) / picks.length);
    const avgNotor = Math.round(picks.reduce((s, d) => s + d.notorietyScore, 0) / picks.length);
    return { count: picks.length, avgPower, avgNotor };
  }, [scored, pantheonSlugs, filledCount]);

  // Dimmed slugs on scatter (everything not in filtered)
  const filteredSlugs = useMemo(() => new Set(filtered.map(d => d.slug)), [filtered]);
  const dimmedSlugs = useMemo(() => {
    if (filtered.length === scored.length) return new Set<string>();
    return new Set(scored.filter(d => !filteredSlugs.has(d.slug)).map(d => d.slug));
  }, [scored, filtered, filteredSlugs]);

  const ScatterDot = useMemo(
    () => makeScatterDot({ pantheonSlugs, dimmedSlugs, onPick: setSelected }),
    [pantheonSlugs, dimmedSlugs]
  );

  const hasFilters = alignment || tierGroup;

  return (
    <div>
      <MismatchCallout powerful={mismatches.powerful} famous={mismatches.famous} />

      {/* View toggle */}
      <div className="flex gap-2 mb-6">
        {(['leaderboard', 'scatter'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-4 py-2 text-sm font-mono rounded-lg border transition-colors ${
              view === v
                ? 'bg-void-700 border-parchment-muted/40 text-parchment'
                : 'bg-void-900 border-void-600 text-parchment-muted hover:text-parchment hover:border-parchment-muted/30'
            }`}
          >
            {v === 'leaderboard' ? 'Top 20' : 'All 316 · Scatter'}
          </button>
        ))}
      </div>

      {/* Lenses (leaderboard only) */}
      {view === 'leaderboard' && (
        <div className="mb-4">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-parchment-muted/70 mb-2">
            Lens
          </p>
          <div className="flex flex-wrap gap-2">
            {LENSES.map(l => (
              <Chip key={l.id} active={lens === l.id} onClick={() => setLens(l.id)}>
                {l.label} <span className="text-parchment-muted/60 italic font-body normal-case ml-1">— {l.hint}</span>
              </Chip>
            ))}
          </div>
        </div>
      )}

      {/* Filter chips */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-parchment-muted/70 shrink-0">Alignment</p>
            {(['Good', 'Evil', 'Neutral', 'Ambiguous'] as const).map(a => (
              <Chip
                key={a}
                active={alignment === a}
                accent={ALIGNMENT_COLOR[a]}
                onClick={() => setAlignment(alignment === a ? '' : a)}
              >
                {a}
              </Chip>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-parchment-muted/70 shrink-0">Tier</p>
            {(['Supreme', 'Cosmic', 'God', 'Lesser', 'Other'] as const).map(t => (
              <Chip
                key={t}
                active={tierGroup === t}
                onClick={() => setTierGroup(tierGroup === t ? '' : t)}
              >
                {t}
              </Chip>
            ))}
          </div>
          {hasFilters && (
            <button
              onClick={() => { setAlignment(''); setTierGroup(''); }}
              className="text-xs font-body italic text-parchment-muted hover:text-parchment underline-offset-2 hover:underline"
            >
              clear filters
            </button>
          )}
        </div>
      </div>

      {/* Council summary (if user has picks) */}
      {councilStats && view === 'scatter' && (
        <div className="mb-3 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm font-body">
          <span className="text-parchment-muted italic">Your Council so far · {councilStats.count} of 12</span>
          <span className="text-parchment-muted">
            avg power <span className="font-mono text-infernal-light">{councilStats.avgPower}</span>
          </span>
          <span className="text-parchment-muted">
            avg notoriety <span className="font-mono text-divine">{councilStats.avgNotor}</span>
          </span>
          <span className="text-xs italic text-parchment-muted/70">— ringed dots on the chart</span>
        </div>
      )}

      {/* Leaderboard */}
      {view === 'leaderboard' && (
        <div className="space-y-2">
          {top20.length === 0 ? (
            <p className="text-parchment-muted italic font-body py-8 text-center">
              No deities match the current filters. Clear a chip above to keep looking.
            </p>
          ) : (
            top20.map((d, i) => (
              <LeaderboardRow
                key={d.slug}
                d={d}
                rank={i + 1}
                lens={lens}
                isInPantheon={pantheonSlugs.has(d.slug)}
                onClick={() => setSelected(d)}
              />
            ))
          )}
        </div>
      )}

      {/* Scatter */}
      {view === 'scatter' && (
        <div className="bg-void-900/60 border border-void-700/50 rounded-xl p-6">
          <div className="mb-3">
            <h2 className="font-display text-parchment-light text-xl mb-1">The Divine Scatter</h2>
            <p className="text-parchment-muted font-body text-sm">
              Every deity plotted. X = how famous, Y = how powerful. Click any dot to read its entry.
              The gap between fame and power is the interesting part.
            </p>
          </div>

          <div className="relative">
            <ResponsiveContainer width="100%" height={520}>
              <ScatterChart margin={{ top: 32, right: 24, bottom: 24, left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  type="number" dataKey="notorietyScore" name="Notoriety"
                  domain={[0, 100]}
                  label={{ value: 'Notoriety →', position: 'insideBottomRight', offset: -8, fill: '#8B7D6B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tick={{ fill: '#8B7D6B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false}
                />
                <YAxis
                  type="number" dataKey="powerScore" name="Power"
                  domain={[0, 100]}
                  label={{ value: '↑ Power', angle: -90, position: 'insideTopLeft', offset: 12, fill: '#8B7D6B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tick={{ fill: '#8B7D6B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false} tickLine={false} width={28}
                />
                <ReferenceLine x={50} stroke="rgba(255,255,255,0.06)" />
                <ReferenceLine y={50} stroke="rgba(255,255,255,0.06)" />
                <Tooltip content={<ScatterTooltipContent />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} />
                <Scatter data={scored} shape={ScatterDot} />
              </ScatterChart>
            </ResponsiveContainer>

            {/* Quadrant labels overlaid on chart */}
            <QuadrantLabels />
          </div>

          {/* Alignment legend */}
          <div className="flex flex-wrap justify-center gap-4 mt-4 font-body text-sm border-t border-void-700/40 pt-4">
            {Object.entries(ALIGNMENT_COLOR).map(([name, color]) => (
              <div key={name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: color }} />
                <span style={{ color }} className="opacity-80 text-xs">{name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scoring note */}
      <div className="mt-8 bg-void-900/40 border border-void-700/30 rounded-lg p-5">
        <p className="font-body text-parchment-dark text-sm leading-relaxed max-w-2xl">
          <span className="text-parchment">Scoring note · </span>
          Power is derived from tier, scale, and current status. Notoriety from medium reach, cultural longevity, and confidence rating.
          These are reasoned estimates, not gospel —{' '}
          <span className="text-parchment-muted italic">which is appropriate, given the subject matter.</span>
        </p>
      </div>

      {/* Modal */}
      {selected && (
        <DeityModal deity={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
