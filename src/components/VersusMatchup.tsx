'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Share2, RotateCw, ArrowRight } from 'lucide-react';
import type { Deity } from '@/lib/types';
import type { Verdict } from '@/lib/versus';
import DeitySignil from './DeitySignil';

const ALIGNMENT_COLOR: Record<string, string> = {
  Good: '#D4AF37',
  Evil: '#C0392B',
  Neutral: '#3B82C4',
  Ambiguous: '#9333EA',
  Unknown: '#8B7D6B',
};

type Phase = 'idle' | 'judging' | 'done' | 'error';

// ─── Deity card ───────────────────────────────────────────────────────────────

function DeityCard({
  deity,
  side,
  isWinner,
  reveal,
}: {
  deity: Deity;
  side: 'A' | 'B';
  isWinner: boolean | null;
  reveal: boolean;
}) {
  const color = ALIGNMENT_COLOR[deity.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
  return (
    <div
      className="relative flex flex-col items-center text-center transition-all duration-700"
      style={{
        opacity: isWinner === false && reveal ? 0.45 : 1,
        transform: isWinner === true && reveal ? 'translateY(-4px)' : 'none',
      }}
    >
      {/* Side label */}
      <p
        className="text-xs font-mono uppercase tracking-[0.3em] mb-3"
        style={{ color: color + 'aa' }}
      >
        Challenger {side}
      </p>

      {/* Winner crown */}
      {isWinner === true && reveal && (
        <p
          className="text-xs font-mono uppercase tracking-[0.25em] mb-2 animate-fade-in"
          style={{ color }}
        >
          ★ Victor ★
        </p>
      )}

      {/* Sigil */}
      <div
        className="rounded-full p-4 mb-4 transition-shadow duration-700"
        style={{
          background: 'rgba(12,8,18,0.6)',
          border: `1px solid ${color}55`,
          boxShadow:
            isWinner === true && reveal
              ? `0 0 40px ${color}44, 0 0 80px ${color}22`
              : `0 0 16px ${color}15`,
        }}
      >
        <DeitySignil deity={deity} size={120} />
      </div>

      {/* Name */}
      <Link
        href={`/?deity=${deity.slug}`}
        className="font-display text-2xl sm:text-3xl text-parchment-light leading-tight mb-1 hover:underline underline-offset-4"
      >
        {deity.name}
      </Link>

      {/* Franchise · tier */}
      <p className="text-xs text-parchment-muted italic font-body mb-2">{deity.franchise}</p>
      <p className="text-[10px] font-mono uppercase tracking-[0.2em]" style={{ color: color + 'cc' }}>
        {deity.tier}
      </p>
    </div>
  );
}

// ─── Loading dots ─────────────────────────────────────────────────────────────

function JudgingState({ deityA, deityB }: { deityA: Deity; deityB: Deity }) {
  return (
    <div className="text-center py-8">
      <p className="font-display text-2xl text-parchment-light mb-3 leading-tight">
        Weighing the matchup…
      </p>
      <p className="font-body italic text-parchment-muted text-sm mb-6 max-w-md mx-auto">
        Power, domain, status, story. {deityA.name} and {deityB.name} are being considered.
      </p>
      <div className="flex justify-center gap-2">
        <span className="block w-2 h-2 rounded-full bg-divine animate-pulse" style={{ animationDelay: '0ms' }} />
        <span className="block w-2 h-2 rounded-full bg-infernal-light animate-pulse" style={{ animationDelay: '180ms' }} />
        <span className="block w-2 h-2 rounded-full bg-ethereal-light animate-pulse" style={{ animationDelay: '360ms' }} />
      </div>
    </div>
  );
}

// ─── Verdict card ─────────────────────────────────────────────────────────────

function CertaintyMeter({ certainty, color }: { certainty: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`Certainty ${certainty} of 5`}>
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          className="block w-5 h-1 rounded-sm transition-colors"
          style={{
            background: n <= certainty ? color : 'rgba(232,220,200,0.15)',
          }}
        />
      ))}
    </div>
  );
}

function CertaintyLabel(c: number): string {
  if (c >= 5) return 'No contest.';
  if (c === 4) return 'Decisive.';
  if (c === 3) return 'Clear winner.';
  if (c === 2) return 'Close fight.';
  return 'Could go either way.';
}

function VerdictCard({
  verdict,
  winner,
  loser,
  onRetell,
  onShare,
  retelling,
  shareLabel,
}: {
  verdict: Verdict;
  winner: Deity;
  loser: Deity;
  onRetell: () => void;
  onShare: () => void;
  retelling: boolean;
  shareLabel: string;
}) {
  const color = ALIGNMENT_COLOR[winner.alignmentNorm] ?? ALIGNMENT_COLOR.Unknown;
  return (
    <div className="mt-10">
      {/* Winner banner */}
      <div
        className="rounded-2xl border p-6 sm:p-8 mb-6"
        style={{
          background: `linear-gradient(135deg, ${color}14 0%, rgba(12,8,18,0.7) 100%)`,
          borderColor: color + '55',
        }}
      >
        <p
          className="text-xs font-mono uppercase tracking-[0.3em] mb-2"
          style={{ color: color + 'cc' }}
        >
          The Verdict
        </p>
        <h2 className="font-display text-3xl sm:text-4xl text-parchment-light leading-tight mb-2">
          {winner.name} <span className="text-parchment-dark italic font-body text-2xl sm:text-3xl">over</span> {loser.name}
        </h2>
        <p className="font-body italic text-parchment-dark text-lg mb-4 max-w-2xl">
          {verdict.key_advantage}
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          <CertaintyMeter certainty={verdict.win_certainty} color={color} />
          <span className="text-xs font-mono uppercase tracking-widest" style={{ color: color + 'aa' }}>
            {CertaintyLabel(verdict.win_certainty)}
          </span>
        </div>
      </div>

      {/* Decisive moment + X-factor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        <div className="rounded-xl border border-void-700/50 bg-void-900/60 p-5">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-parchment-muted mb-2">
            Decisive moment
          </p>
          <p className="font-body text-parchment text-base leading-relaxed">
            {verdict.decisive_moment}
          </p>
        </div>
        <div className="rounded-xl border border-void-700/50 bg-void-900/60 p-5">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-parchment-muted mb-2">
            X-factor
          </p>
          <p className="font-body text-parchment text-base leading-relaxed">{verdict.x_factor}</p>
        </div>
      </div>

      {/* Narrative */}
      <div className="rounded-xl border border-void-700/40 bg-void-900/40 p-6 mb-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-parchment-muted mb-3">
          How it plays out
        </p>
        <div className="font-body text-parchment-light text-base leading-relaxed space-y-3 whitespace-pre-wrap">
          {verdict.narrative}
        </div>
      </div>

      {/* Action row */}
      <div className="flex flex-wrap gap-3 items-center">
        <button
          onClick={onRetell}
          disabled={retelling}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest border border-parchment-muted/30 text-parchment-muted hover:text-parchment hover:border-parchment-muted/60 disabled:opacity-50 transition-colors"
        >
          <RotateCw size={14} className={retelling ? 'animate-spin' : ''} />
          {retelling ? 'Retelling' : 'Retell, different angle'}
        </button>
        <button
          onClick={onShare}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest border border-parchment-muted/30 text-parchment-muted hover:text-parchment hover:border-parchment-muted/60 transition-colors"
        >
          <Share2 size={14} />
          {shareLabel}
        </button>
        <Link
          href="/versus"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-widest border border-parchment-muted/30 text-parchment-muted hover:text-parchment hover:border-parchment-muted/60 transition-colors ml-auto"
        >
          Try another matchup <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function VersusMatchup({
  deityA,
  deityB,
}: {
  deityA: Deity;
  deityB: Deity;
}) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [seed, setSeed] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [shareLabel, setShareLabel] = useState('Copy link');

  const judge = useCallback(
    async (seedToUse: number) => {
      setPhase('judging');
      setError(null);
      setErrorCode(null);
      try {
        const res = await fetch('/api/versus', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slugA: deityA.slug, slugB: deityB.slug, seed: seedToUse }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorCode(data.code ?? null);
          throw new Error(data.error || 'The oracle is silent.');
        }
        setVerdict(data.verdict);
        setPhase('done');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setPhase('error');
      }
    },
    [deityA.slug, deityB.slug]
  );

  const handleBegin = () => judge(seed);
  const handleRetell = () => {
    const next = seed + 1;
    setSeed(next);
    judge(next);
  };
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareLabel('Link copied');
      setTimeout(() => setShareLabel('Copy link'), 2000);
    } catch {
      setShareLabel('Press Ctrl+C');
      setTimeout(() => setShareLabel('Copy link'), 2000);
    }
  };

  const winner =
    verdict && verdict.winner_slug === deityA.slug
      ? deityA
      : verdict
      ? deityB
      : null;
  const loser = winner === deityA ? deityB : winner === deityB ? deityA : null;
  const aIsWinner = winner === null ? null : winner === deityA;

  return (
    <div>
      {/* Header */}
      <header className="mb-10">
        <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
          A Matchup
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-parchment-light leading-tight">
          {deityA.name} <span className="text-parchment-dark italic font-body text-3xl sm:text-4xl">versus</span> {deityB.name}
        </h1>
      </header>

      {/* Arena: two cards + VS */}
      <div className="relative grid grid-cols-[1fr_auto_1fr] gap-4 sm:gap-8 items-center mb-8 max-w-4xl mx-auto">
        <DeityCard deity={deityA} side="A" isWinner={aIsWinner} reveal={phase === 'done'} />

        <div className="font-display text-4xl sm:text-6xl text-parchment-muted/40 select-none">
          vs
        </div>

        <DeityCard
          deity={deityB}
          side="B"
          isWinner={aIsWinner === null ? null : !aIsWinner}
          reveal={phase === 'done'}
        />
      </div>

      {/* Phase content */}
      {phase === 'idle' && (
        <div className="text-center max-w-md mx-auto">
          <p className="font-body italic text-parchment-muted mb-5 leading-relaxed">
            Two gods, different universes, one hypothetical question. Press to find out who wins —
            and why.
          </p>
          <button
            onClick={handleBegin}
            className="inline-flex items-center gap-3 px-6 py-3 rounded-lg font-mono uppercase tracking-[0.2em] text-sm transition-all"
            style={{
              background: 'rgba(212,175,55,0.15)',
              border: '1px solid rgba(212,175,55,0.45)',
              color: '#D4AF37',
            }}
          >
            Begin the judgment <ArrowRight size={16} />
          </button>
        </div>
      )}

      {phase === 'judging' && <JudgingState deityA={deityA} deityB={deityB} />}

      {phase === 'error' && (
        <div className="text-center max-w-md mx-auto rounded-xl border border-infernal/40 bg-void-900/60 p-6">
          <p className="font-display text-xl text-parchment-light mb-2">The oracle is silent.</p>
          <p className="font-body text-parchment-dark text-sm mb-4">{error}</p>
          {errorCode === 'MISSING_API_KEY' ? (
            <p className="font-body italic text-parchment-muted text-xs mb-4">
              Set <code className="font-mono text-parchment">ANTHROPIC_API_KEY</code> in{' '}
              <code className="font-mono text-parchment">.env.local</code> and restart the dev server to enable matchup judging.
            </p>
          ) : null}
          <button
            onClick={handleBegin}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-widest border border-parchment-muted/30 text-parchment-muted hover:text-parchment hover:border-parchment-muted/60 transition-colors"
          >
            <RotateCw size={14} /> Try again
          </button>
        </div>
      )}

      {phase === 'done' && verdict && winner && loser && (
        <VerdictCard
          verdict={verdict}
          winner={winner}
          loser={loser}
          onRetell={handleRetell}
          onShare={handleShare}
          retelling={false}
          shareLabel={shareLabel}
        />
      )}
    </div>
  );
}
