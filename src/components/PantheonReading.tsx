'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePantheon } from '@/hooks/usePantheon';
import { generateReading } from '@/lib/reading';
import { scoreDeity } from '@/lib/scoring';
import DeitySignil from './DeitySignil';
import type { Deity } from '@/lib/types';

const ALIGNMENT_COLOR: Record<string, string> = {
  Good: '#D4AF37', Evil: '#C0392B', Neutral: '#3B82C4',
  Ambiguous: '#9333EA', Unknown: '#8B7D6B',
};

export default function PantheonReading({ allDeities }: { allDeities: Deity[] }) {
  const { slugs, remove, clear, ready } = usePantheon();

  const collected = useMemo(
    () => slugs.map(s => allDeities.find(d => d.slug === s)).filter((d): d is Deity => !!d),
    [slugs, allDeities]
  );

  const reading = useMemo(() => generateReading(collected), [collected]);

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12">

        <div className="mb-10">
          <Link href="/" className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase">
            ← Return to Archive
          </Link>
        </div>

        <header className="mb-4">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
            Your Assembly
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-3 leading-tight">
            {reading.title}
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-xl leading-relaxed">
            {collected.length === 0
              ? 'Your altar is empty. Go collect some gods.'
              : `A pantheon of ${collected.length}.`}
          </p>
        </header>

        <div className="divider-divine mb-10 max-w-sm" />

        {collected.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-parchment-muted font-body text-xl italic mb-6">
              No gods collected yet.
            </p>
            <Link href="/"
              className="text-xs font-mono uppercase tracking-widest text-divine border-b border-divine/40 pb-0.5 hover:opacity-70 transition-opacity">
              Browse the Archive →
            </Link>
          </div>
        ) : (
          <>
            {/* Collected deities */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-10">
              {collected.map(d => {
                const color = ALIGNMENT_COLOR[d.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
                const scored = scoreDeity(d);
                return (
                  <div key={d.slug} className="relative flex flex-col items-center gap-1.5 group">
                    <div className="rounded-xl overflow-hidden"
                      style={{ border: `1px solid ${color}30`, background: 'rgba(12,8,18,0.8)' }}>
                      <div className="p-3 flex justify-center"
                        style={{ background: `radial-gradient(ellipse, ${color}08, transparent)` }}>
                        <DeitySignil deity={d} size={56} />
                      </div>
                    </div>
                    <p className="font-display text-xs text-parchment-light text-center leading-tight line-clamp-2">
                      {d.name}
                    </p>
                    <p className="font-mono text-xs text-center" style={{ color: `${color}99` }}>
                      {scored.combinedScore}
                    </p>
                    <button
                      onClick={() => remove(d.slug)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-void-800 border border-void-600 text-parchment-muted hover:text-parchment text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      title={`Remove ${d.name}`}
                    >×</button>
                  </div>
                );
              })}
            </div>

            {/* The Reading */}
            <div className="space-y-4 mb-10">
              {[
                { label: 'Moral Orientation', text: reading.alignmentVerdict },
                { label: 'Spiritual Priorities', text: reading.domainVerdict },
                { label: 'Relationship to Power', text: reading.tierVerdict },
                { label: 'State of Your Gods', text: reading.statusVerdict },
              ].map(({ label, text }) => text && (
                <div key={label} className="border border-void-700/40 rounded-xl p-6 bg-void-900/60">
                  <p className="text-xs font-mono uppercase tracking-widest text-parchment-muted mb-2">{label}</p>
                  <p className="font-body text-base text-parchment leading-relaxed">{text}</p>
                </div>
              ))}
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
              {[
                { label: 'Alignment', value: reading.stats.dominantAlignment },
                { label: 'Primary Domain', value: reading.stats.dominantDomain },
                { label: 'Power Scale', value: reading.stats.avgPower },
                { label: 'Status Mix', value: reading.stats.statusMix },
              ].map(({ label, value }) => (
                <div key={label} className="bg-void-900/60 border border-void-700/30 rounded-lg p-4 text-center">
                  <p className="text-xs font-mono uppercase tracking-widest text-parchment-muted mb-1">{label}</p>
                  <p className="font-display text-sm text-parchment-light">{value}</p>
                </div>
              ))}
            </div>

            {/* Closing */}
            <div className="text-center">
              <p className="font-body italic text-parchment-muted text-base">
                "{reading.closingLine}"
              </p>
            </div>

            <div className="mt-10 flex justify-center gap-4">
              <Link href="/"
                className="text-xs font-mono uppercase tracking-widest text-parchment-muted hover:text-parchment border-b border-transparent hover:border-parchment-muted/40 pb-0.5 transition-colors">
                ← Add More Gods
              </Link>
              <button
                onClick={clear}
                className="text-xs font-mono uppercase tracking-widest text-parchment-muted hover:text-parchment border-b border-transparent hover:border-parchment-muted/40 pb-0.5 transition-colors"
              >
                Clear Pantheon
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
