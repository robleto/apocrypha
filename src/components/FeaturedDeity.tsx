'use client';

import { useState, useEffect } from 'react';
import type { Deity } from '@/lib/types';
import DeityModal from './DeityModal';

const ALIGNMENT_STYLES: Record<string, {
  border: string; glow: string; label: string; accent: string; bg: string;
}> = {
  Good: {
    border: 'border-divine/40',
    glow: 'shadow-divine',
    label: 'text-divine',
    accent: '#D4AF37',
    bg: 'from-divine/10 via-void-900/60 to-transparent',
  },
  Evil: {
    border: 'border-infernal/40',
    glow: 'shadow-infernal',
    label: 'text-infernal-light',
    accent: '#C0392B',
    bg: 'from-infernal/15 via-void-900/60 to-transparent',
  },
  Neutral: {
    border: 'border-ethereal/40',
    glow: 'shadow-ethereal',
    label: 'text-ethereal-light',
    accent: '#3B82C4',
    bg: 'from-ethereal/10 via-void-900/60 to-transparent',
  },
  Ambiguous: {
    border: 'border-arcane/40',
    glow: 'shadow-arcane',
    label: 'text-arcane-light',
    accent: '#9333EA',
    bg: 'from-arcane/10 via-void-900/60 to-transparent',
  },
  Unknown: {
    border: 'border-parchment-muted/20',
    glow: '',
    label: 'text-parchment-muted',
    accent: '#8B7D6B',
    bg: 'from-parchment-muted/8 via-void-900/60 to-transparent',
  },
};

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86_400_000);
}

export default function FeaturedDeity({ pool }: { pool: Deity[] }) {
  const [deity, setDeity] = useState<Deity | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const idx = getDayOfYear() % pool.length;
    setDeity(pool[idx]);
  }, [pool]);

  if (!deity) return null;

  const styles = ALIGNMENT_STYLES[deity.alignmentNorm] ?? ALIGNMENT_STYLES.Unknown;

  return (
    <>
      <div className={`relative mb-10 rounded-xl border ${styles.border} overflow-hidden`}>
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${styles.bg} pointer-events-none`} />

        <div className="relative p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              {/* Label */}
              <p className="text-xs font-mono uppercase tracking-[0.25em] text-parchment-muted mb-3">
                Today's Entity
              </p>

              {/* Tier + Franchise */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`text-xs font-mono px-2 py-0.5 rounded border ${styles.border} ${styles.label}`}>
                  {deity.tier}
                </span>
                <span className="text-sm text-parchment-muted italic font-body">{deity.franchise}</span>
              </div>

              {/* Name */}
              <h2 className="font-display text-3xl sm:text-4xl text-parchment-light leading-tight mb-2">
                {deity.name}
              </h2>

              {/* Aliases */}
              {deity.aliases && (
                <p className="text-sm italic text-parchment-muted font-body mb-4">"{deity.aliases}"</p>
              )}

              {/* Domain */}
              {deity.domain && (
                <p className="text-sm text-parchment-dark font-body mb-4">
                  <span className="text-xs uppercase tracking-wider text-parchment-muted font-mono">Domain — </span>
                  {deity.domain}
                </p>
              )}

              {/* Description */}
              <p className="text-base text-parchment font-body leading-relaxed max-w-2xl mb-5">
                {deity.description}
              </p>

              <button
                onClick={() => setModalOpen(true)}
                className={`text-xs font-mono uppercase tracking-widest ${styles.label} border-b border-current pb-0.5 hover:opacity-70 transition-opacity`}
              >
                View Full Entry →
              </button>
            </div>

            {/* Side stats */}
            <div className="flex flex-col gap-3 shrink-0 min-w-[120px]">
              {[
                { label: 'Alignment', value: deity.alignment },
                { label: 'Status', value: deity.statusNorm },
                { label: 'Scale', value: deity.scale },
                { label: 'Year', value: deity.yearIntroduced },
              ].filter(r => r.value).map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs font-mono uppercase tracking-widest text-parchment-muted">{label}</p>
                  <p className="text-sm font-body text-parchment">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {modalOpen && <DeityModal deity={deity} onClose={() => setModalOpen(false)} />}
    </>
  );
}
