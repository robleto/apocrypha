'use client';

import Link from 'next/link';
import type { Deity } from '@/lib/types';

const ALIGNMENT_COLOR: Record<string, string> = {
  Good: '#D4AF37', Evil: '#C0392B', Neutral: '#3B82C4',
  Ambiguous: '#9333EA', Unknown: '#8B7D6B',
};

export default function PantheonTray({
  count,
  deities,
  onClear,
}: {
  count: number;
  deities: Deity[];
  onClear: () => void;
}) {
  if (count === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-3 rounded-2xl"
      style={{
        background: 'rgba(12,8,18,0.95)',
        border: '1px solid rgba(212,175,55,0.25)',
        boxShadow: '0 8px 40px rgba(0,0,0,0.8), 0 0 60px rgba(212,175,55,0.06)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
    >
      {/* Mini sigil dots */}
      <div className="flex items-center gap-1 mr-1">
        {deities.slice(0, 6).map(d => {
          const color = ALIGNMENT_COLOR[d.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
          return (
            <span key={d.slug} className="w-2 h-2 rounded-full"
              style={{ background: color, opacity: 0.85 }} />
          );
        })}
        {count > 6 && (
          <span className="text-xs font-mono text-parchment-muted ml-1">+{count - 6}</span>
        )}
      </div>

      <div className="w-px h-5 bg-void-600" />

      <span className="text-xs font-mono text-parchment-muted whitespace-nowrap">
        {count} {count === 1 ? 'deity' : 'deities'} collected
      </span>

      <Link
        href="/pantheon"
        className="text-xs font-mono uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all"
        style={{
          background: 'rgba(212,175,55,0.12)',
          border: '1px solid rgba(212,175,55,0.3)',
          color: '#D4AF37',
        }}
      >
        Read My Pantheon →
      </Link>

      <button
        onClick={onClear}
        className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors"
        title="Clear pantheon"
      >
        ✕
      </button>
    </div>
  );
}
