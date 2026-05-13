'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X, ArrowRight, Shuffle } from 'lucide-react';
import type { AlignmentNorm } from '@/lib/types';

type Pick = {
  slug: string;
  name: string;
  franchise: string;
  tier: string;
  alignmentNorm: AlignmentNorm;
};

const ALIGNMENT_COLOR: Record<string, string> = {
  Good: '#D4AF37',
  Evil: '#C0392B',
  Neutral: '#3B82C4',
  Ambiguous: '#9333EA',
  Unknown: '#8B7D6B',
};

function PickerSide({
  side,
  selected,
  onSelect,
  onClear,
  deities,
  otherSlug,
}: {
  side: 'A' | 'B';
  selected: Pick | null;
  onSelect: (p: Pick) => void;
  onClear: () => void;
  deities: Pick[];
  otherSlug: string | null;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return deities
      .filter(d => d.slug !== otherSlug)
      .filter(
        d =>
          d.name.toLowerCase().includes(q) ||
          d.franchise.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, deities, otherSlug]);

  if (selected) {
    const color = ALIGNMENT_COLOR[selected.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
    return (
      <div
        className="rounded-xl p-5 relative"
        style={{
          background: `linear-gradient(135deg, ${color}10 0%, rgba(12,8,18,0.7) 100%)`,
          border: `1px solid ${color}55`,
        }}
      >
        <p
          className="text-xs font-mono uppercase tracking-[0.3em] mb-2"
          style={{ color: color + 'cc' }}
        >
          Challenger {side}
        </p>
        <p className="font-display text-2xl text-parchment-light leading-tight mb-1">
          {selected.name}
        </p>
        <p className="text-xs text-parchment-muted italic font-body mb-1">{selected.franchise}</p>
        <p
          className="text-[10px] font-mono uppercase tracking-[0.2em]"
          style={{ color: color + 'cc' }}
        >
          {selected.tier}
        </p>
        <button
          onClick={onClear}
          aria-label="Clear selection"
          className="absolute top-3 right-3 w-7 h-7 rounded-full bg-void-800/80 border border-void-600 text-parchment-muted hover:text-parchment focus-visible:text-parchment flex items-center justify-center transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-void-700/60 bg-void-900/40 p-5">
      <p className="text-xs font-mono uppercase tracking-[0.3em] text-parchment-muted/70 mb-3">
        Challenger {side}
      </p>
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-muted pointer-events-none"
        />
        <input
          type="text"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search a deity…"
          className="w-full bg-void-800 border border-void-600 text-parchment placeholder-parchment-muted/40 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-parchment-muted/40 transition-colors"
        />
        {open && results.length > 0 && (
          <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-void-800 border border-void-600 rounded-lg shadow-xl max-h-80 overflow-y-auto">
            {results.map(d => {
              const color = ALIGNMENT_COLOR[d.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
              return (
                <button
                  key={d.slug}
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => {
                    onSelect(d);
                    setQuery('');
                    setOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 hover:bg-void-700/60 transition-colors border-b border-void-700/40 last:border-b-0"
                >
                  <p className="font-display text-sm text-parchment-light leading-tight">
                    {d.name}{' '}
                    <span className="text-xs font-mono ml-1" style={{ color: color + 'aa' }}>
                      {d.tier}
                    </span>
                  </p>
                  <p className="text-xs text-parchment-muted italic font-body">{d.franchise}</p>
                </button>
              );
            })}
          </div>
        )}
        {open && query.trim() && results.length === 0 && (
          <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-void-800 border border-void-600 rounded-lg p-3">
            <p className="text-xs text-parchment-muted italic font-body">
              No deity matches that. Try a different name.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VersusPicker({ deities }: { deities: Pick[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [a, setA] = useState<Pick | null>(null);
  const [b, setB] = useState<Pick | null>(null);

  // Pre-fill A from ?challenger= query param
  useEffect(() => {
    const challengerSlug = searchParams.get('challenger');
    if (challengerSlug && !a) {
      const found = deities.find(d => d.slug === challengerSlug);
      if (found) setA(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const canBattle = !!(a && b && a.slug !== b.slug);

  const handleBattle = () => {
    if (!canBattle || !a || !b) return;
    router.push(`/versus/${a.slug}-vs-${b.slug}`);
  };

  const handleRandom = () => {
    const pool = deities.filter(d => d.slug !== a?.slug && d.slug !== b?.slug);
    if (pool.length < 2) return;
    const i1 = Math.floor(Math.random() * pool.length);
    let i2 = Math.floor(Math.random() * pool.length);
    while (i2 === i1) i2 = Math.floor(Math.random() * pool.length);
    setA(pool[i1]);
    setB(pool[i2]);
  };

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 md:gap-6 items-stretch">
        <PickerSide
          side="A"
          selected={a}
          onSelect={setA}
          onClear={() => setA(null)}
          deities={deities}
          otherSlug={b?.slug ?? null}
        />
        <div className="hidden md:flex items-center justify-center font-display text-3xl text-parchment-muted/40 select-none">
          vs
        </div>
        <PickerSide
          side="B"
          selected={b}
          onSelect={setB}
          onClear={() => setB(null)}
          deities={deities}
          otherSlug={a?.slug ?? null}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={handleRandom}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-parchment-muted hover:text-parchment transition-colors"
        >
          <Shuffle size={14} />
          Surprise me
        </button>

        <button
          onClick={handleBattle}
          disabled={!canBattle}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-lg font-mono uppercase tracking-[0.2em] text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: canBattle ? 'rgba(212,175,55,0.18)' : 'rgba(12,8,18,0.5)',
            border: `1px solid ${canBattle ? 'rgba(212,175,55,0.55)' : 'rgba(139,125,107,0.25)'}`,
            color: canBattle ? '#D4AF37' : '#8B7D6B',
          }}
        >
          Battle <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
