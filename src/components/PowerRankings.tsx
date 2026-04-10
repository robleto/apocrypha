'use client';

import { useState } from 'react';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import type { ScoredDeity } from '@/lib/scoring';

const ALIGNMENT_COLOR: Record<string, string> = {
  Good:      '#D4AF37',
  Evil:      '#C0392B',
  Neutral:   '#3B82C4',
  Ambiguous: '#9333EA',
  Unknown:   '#8B7D6B',
};

const QUADRANTS = [
  { x: 72, y: 78, label: 'The Pantheon',        sub: 'Famous & Feared' },
  { x: 12, y: 78, label: 'Feared but Forgotten', sub: 'Power without fame' },
  { x: 72, y: 18, label: 'Famous but Frail',     sub: 'Fame without power' },
  { x: 12, y: 18, label: 'Lost to Myth',          sub: 'Neither' },
];

function ScatterDot(props: {
  cx?: number; cy?: number; fill?: string;
  payload?: ScoredDeity; r?: number;
}) {
  const { cx = 0, cy = 0, payload } = props;
  const color = ALIGNMENT_COLOR[payload?.alignmentNorm ?? 'Unknown'];
  return (
    <circle
      cx={cx} cy={cy} r={4}
      fill={color} fillOpacity={0.75}
      stroke={color} strokeWidth={1} strokeOpacity={0.4}
    />
  );
}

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
      <p className="text-xs text-parchment-muted font-body mt-2 italic line-clamp-2">{d.tier} · {d.scale}</p>
    </div>
  );
}

export default function PowerRankings({ scored }: { scored: ScoredDeity[] }) {
  const [view, setView] = useState<'leaderboard' | 'scatter'>('leaderboard');
  const top20 = scored.slice(0, 20);

  return (
    <div>
      {/* Toggle */}
      <div className="flex gap-2 mb-8">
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
            {v === 'leaderboard' ? 'Top 20' : 'All Deities — Scatter'}
          </button>
        ))}
      </div>

      {view === 'leaderboard' && (
        <div className="space-y-2">
          {/* Legend */}
          <div className="flex gap-6 mb-5 font-mono text-xs text-parchment-muted">
            <span className="flex items-center gap-2"><span className="w-8 h-2 rounded bg-divine inline-block" /> Notoriety</span>
            <span className="flex items-center gap-2"><span className="w-8 h-2 rounded bg-infernal-light inline-block" /> Combat Power</span>
          </div>

          {top20.map((d, i) => {
            const color = ALIGNMENT_COLOR[d.alignmentNorm];
            return (
              <div key={d.slug} className="bg-void-900/60 border border-void-700/40 rounded-lg p-4 hover:border-void-600/60 transition-colors">
                <div className="flex items-start gap-4">
                  {/* Rank */}
                  <span className="font-mono text-lg text-parchment-muted w-8 shrink-0 text-right pt-0.5">
                    {i + 1}
                  </span>

                  <div className="flex-1 min-w-0">
                    {/* Name + meta */}
                    <div className="flex items-baseline gap-3 mb-2 flex-wrap">
                      <span className="font-display text-base text-parchment-light">{d.name}</span>
                      <span className="text-xs text-parchment-muted italic font-body truncate">{d.franchise}</span>
                      <span className="text-xs font-mono shrink-0" style={{ color }}>{d.tier}</span>
                    </div>

                    {/* Notoriety bar */}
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

                    {/* Power bar */}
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

                  {/* Combined score */}
                  <div className="text-right shrink-0">
                    <span className="font-display text-2xl" style={{ color }}>{d.combinedScore}</span>
                    <p className="text-xs font-mono text-parchment-muted">combined</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'scatter' && (
        <div className="bg-void-900/60 border border-void-700/50 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="font-display text-parchment-light text-xl mb-1">The Divine Scatter</h2>
            <p className="text-parchment-muted font-body text-sm">
              Every deity plotted. X = how famous, Y = how powerful. The gap between those two things is the interesting part.
            </p>
          </div>

          <ResponsiveContainer width="100%" height={480}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />

              <XAxis
                type="number" dataKey="notorietyScore" name="Notoriety"
                domain={[0, 100]} label={{ value: 'Notoriety →', position: 'insideBottomRight', offset: -8, fill: '#8B7D6B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                tick={{ fill: '#8B7D6B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false}
              />
              <YAxis
                type="number" dataKey="powerScore" name="Power"
                domain={[0, 100]} label={{ value: '↑ Power', angle: -90, position: 'insideTopLeft', offset: 12, fill: '#8B7D6B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                tick={{ fill: '#8B7D6B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={false} tickLine={false} width={28}
              />

              {/* Quadrant lines */}
              <ReferenceLine x={50} stroke="rgba(255,255,255,0.06)" />
              <ReferenceLine y={50} stroke="rgba(255,255,255,0.06)" />

              <Tooltip content={<ScatterTooltipContent />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} />

              <Scatter data={scored} shape={<ScatterDot />} />
            </ScatterChart>
          </ResponsiveContainer>

          {/* Quadrant labels */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            {QUADRANTS.map(q => (
              <div key={q.label} className="text-center p-2">
                <p className="font-display text-sm text-parchment-dark">{q.label}</p>
                <p className="font-body text-xs text-parchment-muted italic">{q.sub}</p>
              </div>
            ))}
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

      <div className="mt-8 bg-void-900/40 border border-void-700/30 rounded-lg p-5">
        <p className="font-body text-parchment-dark text-sm leading-relaxed max-w-2xl">
          <span className="text-parchment font-medium">Scoring note:</span>{' '}
          Power is derived from tier, scale, and current status. Notoriety from medium reach, cultural longevity, and confidence rating.
          These are reasoned estimates, not gospel —{' '}
          <span className="text-parchment-muted italic">which is appropriate, given the subject matter.</span>
        </p>
      </div>
    </div>
  );
}
