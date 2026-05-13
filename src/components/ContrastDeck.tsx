'use client';

import { useState, useEffect } from 'react';
import {
  Plus, Minus, Check, Flame,
  ArrowRight, ArrowLeft, RotateCcw,
} from 'lucide-react';

export type Reaction = 'lost' | 'kept' | 'improved';

export interface SourceNotes {
  preserved: string[];
  dropped: string[];
  added: string[];
  sources: string;
}

export interface Pair {
  id: string;
  ancient: {
    name: string;
    pantheon: string;
    domain: string;
    nature: string;
    humanDimension: string;
  };
  modern: {
    name: string;
    franchise: string;
    whatBecame: string;
  };
  shift: string;
  hotTakeVerdict: Reaction;
  hotTakeReasoning: string;
  sourceNotes: SourceNotes;
}

type Votes = Record<string, number>;

const VOTES_KEY = 'apocrypha-contrast-reactions-v5';
const CARD_KEY = 'apocrypha-contrast-card-index';
const LEGACY_KEYS = [
  'apocrypha-contrast-reactions-v4',
  'apocrypha-contrast-reactions-v3',
  'apocrypha-contrast-reactions-v2',
];

const PANTHEON_COLORS: Record<string, string> = {
  Greek:    'text-ethereal-light',
  Norse:    'text-divine',
  Egyptian: 'text-arcane-light',
};

// Hot-take verdict → slider position
const HOT_TAKE_VALUE: Record<Reaction, number> = {
  lost:     -65,
  kept:       0,
  improved:  65,
};

const REACTION_COLOR: Record<Reaction, string> = {
  lost:     '#C0392B',
  kept:     '#8B7D6B',
  improved: '#3DCB8E',
};

const REACTION_LABEL: Record<Reaction, string> = {
  lost:     'Team Ancient',
  kept:     'Tied',
  improved: 'Team Modern',
};

// ─── Persistence ──────────────────────────────────────────────────────────────

function legacyToNumber(r: unknown): number {
  if (typeof r === 'number') return r;
  if (r === 'lost' || r === 'loss' || r === 'betrayal') return -65;
  if (r === 'improved') return 65;
  if (r === 'kept' || r === 'translation') return 0;
  return 0;
}

function loadVotes(): Votes {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(VOTES_KEY);
    if (raw) return JSON.parse(raw);
    const v4raw = localStorage.getItem(LEGACY_KEYS[0]);
    if (v4raw) {
      const v4 = JSON.parse(v4raw) as Record<string, { gut: number; final: number }>;
      const migrated: Votes = {};
      for (const [id, v] of Object.entries(v4)) migrated[id] = v.final;
      localStorage.setItem(VOTES_KEY, JSON.stringify(migrated));
      LEGACY_KEYS.forEach(k => localStorage.removeItem(k));
      return migrated;
    }
    const v3raw = localStorage.getItem(LEGACY_KEYS[1]);
    if (v3raw) {
      const v3 = JSON.parse(v3raw) as Record<string, { gut: string; final: string }>;
      const migrated: Votes = {};
      for (const [id, v] of Object.entries(v3)) migrated[id] = legacyToNumber(v.final);
      localStorage.setItem(VOTES_KEY, JSON.stringify(migrated));
      LEGACY_KEYS.forEach(k => localStorage.removeItem(k));
      return migrated;
    }
    const v2raw = localStorage.getItem(LEGACY_KEYS[2]);
    if (v2raw) {
      const v2 = JSON.parse(v2raw) as Record<string, string>;
      const migrated: Votes = {};
      for (const [id, r] of Object.entries(v2)) migrated[id] = legacyToNumber(r);
      localStorage.setItem(VOTES_KEY, JSON.stringify(migrated));
      LEGACY_KEYS.forEach(k => localStorage.removeItem(k));
      return migrated;
    }
    return {};
  } catch {
    return {};
  }
}

function saveVotes(v: Votes) {
  try { localStorage.setItem(VOTES_KEY, JSON.stringify(v)); } catch {}
}

function loadCardIndex(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(CARD_KEY);
    if (!raw) return 0;
    const n = parseInt(raw, 10);
    return Number.isInteger(n) ? n : 0;
  } catch {
    return 0;
  }
}

function saveCardIndex(i: number) {
  try { localStorage.setItem(CARD_KEY, String(i)); } catch {}
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function firstSentence(s: string): string {
  const trimmed = s.trim();
  const match = trimmed.match(/^([^.!?]+[.!?])/);
  if (match) return match[1].trim().replace(/\.$/, '');
  return trimmed.split(' ').slice(0, 8).join(' ');
}

// ─── Named stance + interpretive paragraph ────────────────────────────────────

type Stance = {
  stance: string;
  gloss: string;
  meaning: string;
  tone: string;
};

function namedStance(avgScore: number, answered: number): Stance {
  if (answered === 0) {
    return {
      stance: 'Undecided',
      gloss: 'No reads yet.',
      meaning: 'Move through the pairs to find your lean.',
      tone: '#8B7D6B',
    };
  }
  const s = avgScore;

  if (s <= -75) return {
    stance: 'Ancient zealot',
    gloss: 'You believe modern fiction has gutted the gods. The old ones were the real thing.',
    meaning:
      'You think the modernization sold the gods out. The original deities asked something of their worshippers — accountability, attention, sacrifice — and the new versions ask nothing back. You see this not as nostalgia but as accuracy: something real was given up when myth became content.',
    tone: '#C0392B',
  };

  if (s <= -45) return {
    stance: 'Old-school',
    gloss: 'You see modernization as mostly a loss. The trade rarely favored the gods.',
    meaning:
      "You see most modernizations as downgrades. The names and icons survive but the meaning underneath rarely does. You're not against adaptation in principle — but in practice, the trade keeps going the same way: depth for spectacle, accountability for plot, function for personality.",
    tone: '#C0392B',
  };

  if (s <= -15) return {
    stance: 'Lean ancient',
    gloss: "You're skeptical of what fiction did. You lean toward the originals, with reservations.",
    meaning:
      "You're skeptical of the modernizations but not absolute. Some adaptations earn their place. Most just borrow names. You notice what gets dropped each time — the self-sacrifice, the moral framework, the cosmological role — and you tally the cost.",
    tone: '#D4AF37',
  };

  if (s <  15) return {
    stance: 'Pragmatic',
    gloss: 'You weigh pair by pair. The trade is real both ways — neither tradition has the monopoly.',
    meaning:
      "You read pair by pair. You don't think 'ancient vs. modern' resolves into a single answer — some adaptations deepen the source, some flatten it. The honest position is that the trade is real both ways. The interesting question isn't who wins but what specifically gets traded each time.",
    tone: '#E8DCC8',
  };

  if (s <  45) return {
    stance: 'Lean modern',
    gloss: "You're open to the new readings, with reservations. The modern gods earned some of the inheritance.",
    meaning:
      "You're generally open to how fiction has reread the gods. Most modernizations preserve or extend their sources — reaching new audiences, asking new questions, sometimes resolving ambiguities the originals only gestured at. You hold reservations on the cases where adaptation becomes mere costume.",
    tone: '#D4AF37',
  };

  if (s <  75) return {
    stance: 'Modernist',
    gloss: 'You think the new gods earned the inheritance. Modernization is evolution, not erosion.',
    meaning:
      "You think modern fiction has earned its inheritance. The new versions don't just borrow names — they extend, complicate, and modernize the original questions. You see the modernization as fiction doing what fiction does: keeping the old gods alive by giving them new things to be.",
    tone: '#3DCB8E',
  };

  return {
    stance: 'True believer',
    gloss: 'You think the new gods are simply better. More depth, more reach, more relevance.',
    meaning:
      "You think the modern versions are simply better. The originals were limited by their time, their cultures, their authors' assumptions. Modern adaptations have more reach, more depth, more dimension. They treat humans as subjects, not props. That's progress, not loss.",
    tone: '#3DCB8E',
  };
}

// ─── Slim horizontal aggregate bar ────────────────────────────────────────────

function AggregateBar({
  avgScore,
  hasData,
  stance,
}: {
  avgScore: number;
  hasData: boolean;
  stance: Stance;
}) {
  const pct = ((avgScore + 100) / 2);
  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between text-[10px] font-mono uppercase tracking-[0.25em] mb-3">
        <span className="text-infernal-light/70">Ancient</span>
        <span className="text-parchment-muted/60">Same</span>
        <span className="text-[#3DCB8E]/70">Modern</span>
      </div>
      <div
        className="relative h-2 rounded-full overflow-visible"
        style={{
          background:
            'linear-gradient(to right, rgba(192,57,43,0.55) 0%, rgba(192,57,43,0.22) 32%, rgba(232,220,200,0.18) 50%, rgba(61,203,142,0.22) 68%, rgba(61,203,142,0.55) 100%)',
        }}
      >
        <span className="absolute left-1/2 top-0 bottom-0 w-px bg-parchment-muted/40 pointer-events-none" />
        <span
          className="absolute top-1/2 w-4 h-4 rounded-full pointer-events-none"
          style={{
            left: `${pct}%`,
            transform: 'translate(-50%, -50%)',
            background: hasData ? stance.tone : 'rgba(232,220,200,0.35)',
            boxShadow: hasData ? `0 0 14px ${stance.tone}66` : 'none',
            transition:
              'left 600ms cubic-bezier(0.32, 0.72, 0.32, 0.98), background-color 300ms, box-shadow 300ms',
          }}
        />
      </div>
    </div>
  );
}

// ─── Source notes (compact, always visible) ───────────────────────────────────

function SourceNotesPanel({ notes }: { notes: SourceNotes }) {
  return (
    <div className="border-t border-void-700/30 bg-void-950/30 px-6 sm:px-8 py-4">
      <span className="block text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/70 mb-3">
        From the sources
      </span>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5 gap-y-4">
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <Check size={11} className="text-[#3DCB8E]" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#3DCB8E]/90">
              Preserved
            </span>
          </div>
          <ul className="space-y-1">
            {notes.preserved.map((p, i) => (
              <li key={i} className="font-body text-xs text-parchment-dark/90 leading-snug">{p}</li>
            ))}
          </ul>
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <Minus size={11} className="text-infernal-light" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-infernal-light/90">
              Dropped
            </span>
          </div>
          <ul className="space-y-1">
            {notes.dropped.map((d, i) => (
              <li key={i} className="font-body text-xs text-parchment-dark/90 leading-snug">{d}</li>
            ))}
          </ul>
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <Plus size={11} className="text-divine" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-divine/90">
              Added
            </span>
          </div>
          <ul className="space-y-1">
            {notes.added.map((a, i) => (
              <li key={i} className="font-body text-xs text-parchment-dark/90 leading-snug">{a}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-[9px] font-mono text-parchment-muted/50 italic">
        Sources: {notes.sources}
      </p>
    </div>
  );
}

// ─── Slider (with hot-take notch) ─────────────────────────────────────────────

function PairSlider({
  pairName,
  value,
  onChange,
  hotTakeValue,
  hotTakeVerdict,
  hotTakeReasoning,
}: {
  pairName: string;
  value: number | undefined;
  onChange: (n: number) => void;
  hotTakeValue: number;
  hotTakeVerdict: Reaction;
  hotTakeReasoning: string;
}) {
  const touched = value !== undefined;
  const finalValue = value ?? 0;
  const hotTakePct = ((hotTakeValue + 100) / 2);
  const verdictColor = REACTION_COLOR[hotTakeVerdict];

  return (
    <div className="border-t border-void-700/30">
      <div className="px-6 sm:px-8 py-5">
        <div className="flex items-baseline justify-between mb-3">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/70">
            Your take
          </p>
          {!touched && (
            <p className="text-[10px] font-mono italic text-parchment-muted/50">
              Slide to set
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-infernal-light/70 shrink-0">
            Ancient
          </span>
          <div className="relative flex-1">
            {/* Hot-take notch */}
            <div
              className="absolute pointer-events-none z-10"
              style={{
                left: `${hotTakePct}%`,
                top: 4,
                bottom: 4,
                transform: 'translateX(-50%)',
                width: 2,
                background: 'rgba(212, 175, 55, 0.7)',
                borderRadius: 1,
              }}
              aria-hidden
            >
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-mono uppercase tracking-widest text-divine/70 whitespace-nowrap">
                hot take
              </span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={finalValue}
              onChange={e => onChange(Number(e.target.value))}
              className={`contrast-slider ${touched ? '' : 'untouched'}`}
              aria-label={`Your read on ${pairName}: ancient or modern`}
            />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#3DCB8E]/70 shrink-0">
            Modern
          </span>
        </div>
      </div>

      {/* Hot-take reveal — only after the user places the bar */}
      {touched && (() => {
        const isLost = hotTakeVerdict === 'lost';
        const isImproved = hotTakeVerdict === 'improved';
        const revealBg = isLost
          ? `linear-gradient(to right, ${verdictColor}22 0%, rgba(12,8,18,0.4) 75%)`
          : isImproved
          ? `linear-gradient(to left, ${verdictColor}22 0%, rgba(12,8,18,0.4) 75%)`
          : 'rgba(12,8,18,0.4)';
        const headerAlign = isImproved ? 'justify-end' : 'justify-start';
        const textAlign = isImproved ? 'text-right' : 'text-left';
        return (
          <div
            className="px-6 sm:px-8 py-4 border-t border-void-700/30 animate-fade-in"
            style={{ background: revealBg }}
          >
            <div className={`flex items-baseline gap-2 mb-1.5 flex-wrap ${headerAlign}`}>
              <span className="flex items-center gap-1.5 shrink-0">
                <Flame size={11} className="text-divine" />
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/80">
                  Our hot take
                </span>
              </span>
              <span
                className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded shrink-0"
                style={{
                  color: verdictColor,
                  background: verdictColor + '18',
                  border: `1px solid ${verdictColor}55`,
                }}
              >
                {REACTION_LABEL[hotTakeVerdict]}
              </span>
            </div>
            <p className={`font-body text-sm italic text-parchment-dark leading-relaxed ${textAlign}`}>
              {hotTakeReasoning}
            </p>
          </div>
        );
      })()}
    </div>
  );
}

// ─── Progress strip ───────────────────────────────────────────────────────────

function ProgressStrip({
  totalCards,
  cardIndex,
  pairsCount,
}: {
  totalCards: number;
  cardIndex: number;
  pairsCount: number;
}) {
  let label: string;
  if (cardIndex === 0) label = 'Intro';
  else if (cardIndex === totalCards - 1) label = 'Results';
  else label = `Pair ${cardIndex} of ${pairsCount}`;

  return (
    <div className="flex items-center justify-between mb-5">
      <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/70">
        {label}
      </p>
      <div className="flex gap-1.5">
        {Array.from({ length: totalCards }).map((_, i) => (
          <span
            key={i}
            className="block h-1.5 rounded-full transition-all duration-300"
            style={{
              width: i === cardIndex ? 28 : 8,
              background:
                i === cardIndex
                  ? 'rgba(232,220,200,0.85)'
                  : i < cardIndex
                  ? 'rgba(232,220,200,0.4)'
                  : 'rgba(232,220,200,0.15)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Card frame ───────────────────────────────────────────────────────────────

function CardFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-void-700/40 rounded-xl overflow-hidden bg-void-900/30">
      {children}
    </div>
  );
}

// ─── Intro card ───────────────────────────────────────────────────────────────

function IntroCard({ onStart }: { onStart: () => void }) {
  return (
    <CardFrame>
      <div className="px-6 sm:px-10 py-10 sm:py-14 text-center">
        <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/70 mb-5">
          The game
        </p>
        <div className="flex items-baseline justify-center gap-5 sm:gap-8 mb-6">
          <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-infernal-light">
            Ancient
          </h2>
          <span className="font-body italic text-parchment-muted text-lg sm:text-xl">vs</span>
          <h2 className="font-display text-4xl sm:text-5xl tracking-tight text-[#3DCB8E]">
            Modern
          </h2>
        </div>
        <p className="font-body text-base sm:text-lg text-parchment-dark leading-relaxed max-w-xl mx-auto mb-6">
          Six pairs. Each one is an ancient god and the modern fictional version of them. For each
          pair you&rsquo;ll see what carried over from the canonical sources, a hot take, and a
          slider. Pull it toward whichever side you think wins. After all six, the average names
          what you actually believe about the modernization of myth.
        </p>
        <p className="font-body italic text-parchment-muted/80 text-sm max-w-md mx-auto mb-8">
          No right answers. Your read stays on this device.
        </p>
        <button
          onClick={onStart}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-lg font-mono uppercase tracking-[0.2em] text-sm transition-all"
          style={{
            background: 'rgba(212,175,55,0.15)',
            border: '1px solid rgba(212,175,55,0.45)',
            color: '#D4AF37',
          }}
        >
          Begin <ArrowRight size={16} />
        </button>
      </div>
    </CardFrame>
  );
}

// ─── Pair card (simplified) ───────────────────────────────────────────────────

function PairCard({
  pair,
  vote,
  onVote,
  onNext,
  onPrev,
  canAdvance,
}: {
  pair: Pair;
  vote: number | undefined;
  onVote: (n: number) => void;
  onNext: () => void;
  onPrev: () => void;
  canAdvance: boolean;
}) {
  const labelClass = PANTHEON_COLORS[pair.ancient.pantheon] ?? 'text-parchment-muted';
  const modernTagline = firstSentence(pair.modern.whatBecame);

  return (
    <CardFrame>
      {/* Compact two-column bio */}
      <div className="grid grid-cols-1 sm:grid-cols-2">
        <div className="px-6 sm:px-8 py-5 bg-void-900/80 border-b sm:border-b-0 sm:border-r border-void-700/40">
          <div className="flex items-center gap-2 mb-2 text-[10px] font-mono uppercase tracking-widest">
            <span className={labelClass}>{pair.ancient.pantheon}</span>
            <span className="text-parchment-muted/40">·</span>
            <span className="text-parchment-muted">Ancient</span>
          </div>
          <h3 className="font-display text-2xl text-parchment-light leading-tight mb-1">
            {pair.ancient.name}
          </h3>
          <p className={`font-mono text-xs ${labelClass} opacity-75`}>
            {pair.ancient.domain}
          </p>
        </div>
        <div className="px-6 sm:px-8 py-5 bg-void-800/40">
          <div className="flex items-center gap-2 mb-2 text-[10px] font-mono uppercase tracking-widest">
            <span className="text-parchment-muted">{pair.modern.franchise}</span>
            <span className="text-parchment-muted/40">·</span>
            <span className="text-parchment-muted">Modern</span>
          </div>
          <h3 className="font-display text-2xl text-parchment-light leading-tight mb-1">
            {pair.modern.name}
          </h3>
          <p className="font-mono text-xs text-parchment-muted/75">
            {modernTagline}
          </p>
        </div>
      </div>

      {/* Sources — right under the two characters */}
      <SourceNotesPanel notes={pair.sourceNotes} />

      {/* The Shift — small inline lead-in to the slider */}
      <div className="px-6 sm:px-8 py-4 border-t border-void-700/30 bg-void-950/40">
        <p className="font-display text-base text-parchment-light mb-1">
          The Shift
        </p>
        <p className="font-body text-sm text-parchment-dark italic leading-relaxed">
          {pair.shift}
        </p>
      </div>

      {/* Slider — with hot-take notch + post-touch reveal */}
      <PairSlider
        pairName={pair.ancient.name}
        value={vote}
        onChange={onVote}
        hotTakeValue={HOT_TAKE_VALUE[pair.hotTakeVerdict]}
        hotTakeVerdict={pair.hotTakeVerdict}
        hotTakeReasoning={pair.hotTakeReasoning}
      />

      {/* Navigation */}
      <div className="px-6 sm:px-8 py-4 border-t border-void-700/30 flex items-center justify-between">
        <button
          onClick={onPrev}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-parchment-muted hover:text-parchment transition-colors"
        >
          <ArrowLeft size={14} /> Previous
        </button>
        <button
          onClick={onNext}
          disabled={!canAdvance}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-[0.2em] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: canAdvance ? 'rgba(212,175,55,0.15)' : 'transparent',
            border: `1px solid ${canAdvance ? 'rgba(212,175,55,0.45)' : 'rgba(139,125,107,0.25)'}`,
            color: canAdvance ? '#D4AF37' : '#8B7D6B',
          }}
        >
          {canAdvance ? 'Next' : 'Move the slider first'} <ArrowRight size={14} />
        </button>
      </div>
    </CardFrame>
  );
}

// ─── Results card ─────────────────────────────────────────────────────────────

function ResultsCard({
  pairs,
  votes,
  onReset,
  onPrev,
}: {
  pairs: Pair[];
  votes: Votes;
  onReset: () => void;
  onPrev: () => void;
}) {
  const [shareLabel, setShareLabel] = useState('Copy your verdict');

  const answeredPairs = pairs.filter(p => p.id in votes);
  const answered = answeredPairs.length;
  const total = answeredPairs.reduce((s, p) => s + votes[p.id], 0);
  const avg = answered > 0 ? Math.round(total / answered) : 0;
  const stance = namedStance(avg, answered);

  function verbalScore(n: number): string {
    if (n <= -75) return 'ancient much better';
    if (n <= -25) return 'ancient better';
    if (n <  -10) return 'leans ancient';
    if (n <=  10) return 'roughly even';
    if (n <   25) return 'leans modern';
    if (n <   75) return 'modern better';
    return 'modern much better';
  }

  const ranked = [...answeredPairs].sort(
    (a, b) => Math.abs(votes[b.id]) - Math.abs(votes[a.id])
  );
  const strongest = ranked.slice(0, 3).filter(p => Math.abs(votes[p.id]) >= 30);
  const ambivalent = ranked
    .slice()
    .reverse()
    .slice(0, 3)
    .filter(p => Math.abs(votes[p.id]) <= 15);

  const handleShare = async () => {
    const text =
      `On The Apocrypha's Then & Now (${answered} of ${pairs.length}): ` +
      `${avg > 0 ? '+' : ''}${avg} on the Ancient↔Modern dial. ` +
      `My read: ${stance.stance} — ${stance.gloss}`;
    try {
      await navigator.clipboard.writeText(text);
      setShareLabel('Copied');
      setTimeout(() => setShareLabel('Copy your verdict'), 2000);
    } catch {
      setShareLabel('Press Ctrl+C');
      setTimeout(() => setShareLabel('Copy your verdict'), 2000);
    }
  };

  return (
    <CardFrame>
      <div
        className="px-6 sm:px-10 py-8 sm:py-10"
        style={{
          background: `linear-gradient(135deg, ${stance.tone}10 0%, rgba(12,8,18,0.6) 100%)`,
        }}
      >
        <p
          className="text-[10px] font-mono uppercase tracking-[0.3em] mb-3"
          style={{ color: stance.tone + 'cc' }}
        >
          Your verdict · {avg > 0 ? `+${avg}` : avg} on the dial
        </p>
        <h2 className="font-display text-3xl sm:text-4xl text-parchment-light leading-tight mb-2">
          {stance.stance}.
        </h2>
        <p className="font-body italic text-parchment-dark text-lg leading-relaxed max-w-2xl mb-6">
          {stance.gloss}
        </p>

        <AggregateBar avgScore={avg} hasData={answered > 0} stance={stance} />
      </div>

      <div className="px-6 sm:px-10 py-7 border-t border-void-700/30">
        <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/70 mb-3">
          What this might mean
        </p>
        <p className="font-body text-parchment-light text-base sm:text-lg leading-relaxed max-w-2xl">
          {stance.meaning}
        </p>
      </div>

      {strongest.length > 0 && (
        <div className="px-6 sm:px-10 py-6 border-t border-void-700/30">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/70 mb-2">
            Where you have a strong read
          </p>
          <ul className="space-y-1.5">
            {strongest.map(p => {
              const v = votes[p.id];
              return (
                <li key={p.id} className="font-body text-sm text-parchment-dark">
                  <span className="font-display text-parchment-light">{p.ancient.name}</span>
                  <span className="text-parchment-muted italic">
                    {' '}— {v > 0 ? `+${v}` : v} ({verbalScore(v)})
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {ambivalent.length > 0 && strongest.length > 0 && (
        <div className="px-6 sm:px-10 py-6 border-t border-void-700/30">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-parchment-muted/70 mb-2">
            Where you&rsquo;re ambivalent
          </p>
          <ul className="space-y-1.5">
            {ambivalent.map(p => {
              const v = votes[p.id];
              return (
                <li key={p.id} className="font-body text-sm text-parchment-dark">
                  <span className="font-display text-parchment-light">{p.ancient.name}</span>
                  <span className="text-parchment-muted italic">
                    {' '}— {v > 0 ? `+${v}` : v} ({verbalScore(v)})
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="px-6 sm:px-10 py-6 border-t border-void-700/30">
        <p className="font-body italic text-parchment-muted text-sm text-center max-w-xl mx-auto">
          We didn&rsquo;t stop imagining gods. We stopped imagining gods who needed anything from us.
        </p>
      </div>

      <div className="px-6 sm:px-8 py-4 border-t border-void-700/30 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onPrev}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-parchment-muted hover:text-parchment transition-colors"
        >
          <ArrowLeft size={14} /> Back to pairs
        </button>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleShare}
            className="text-xs font-mono uppercase tracking-widest px-4 py-2 rounded-lg border border-parchment-muted/30 text-parchment-muted hover:text-parchment hover:border-parchment-muted/60 transition-colors"
          >
            {shareLabel}
          </button>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 text-sm font-body italic text-parchment-muted hover:text-parchment underline-offset-2 hover:underline px-1"
          >
            <RotateCcw size={12} /> Start over
          </button>
        </div>
      </div>
    </CardFrame>
  );
}

// ─── Main deck controller ─────────────────────────────────────────────────────

export default function ContrastDeck({ pairs }: { pairs: Pair[] }) {
  const [votes, setVotes] = useState<Votes>({});
  const [cardIndex, setCardIndex] = useState(0);
  const [ready, setReady] = useState(false);

  const totalCards = pairs.length + 2;

  useEffect(() => {
    const loaded = loadVotes();
    setVotes(loaded);
    const idx = loadCardIndex();
    setCardIndex(Math.min(Math.max(idx, 0), pairs.length + 1));
    setReady(true);
  }, [pairs.length]);

  const goNext = () => {
    setCardIndex(i => {
      const n = Math.min(i + 1, totalCards - 1);
      saveCardIndex(n);
      return n;
    });
  };
  const goPrev = () => {
    setCardIndex(i => {
      const n = Math.max(i - 1, 0);
      saveCardIndex(n);
      return n;
    });
  };

  const setVote = (pairId: string, n: number) => {
    setVotes(prev => {
      const next = { ...prev, [pairId]: n };
      saveVotes(next);
      return next;
    });
  };

  const reset = () => {
    setVotes({});
    saveVotes({});
    setCardIndex(0);
    saveCardIndex(0);
  };

  if (!ready) return null;

  let cardEl: React.ReactNode;
  if (cardIndex === 0) {
    cardEl = <IntroCard onStart={goNext} />;
  } else if (cardIndex >= 1 && cardIndex <= pairs.length) {
    const pair = pairs[cardIndex - 1];
    const vote = votes[pair.id];
    cardEl = (
      <PairCard
        pair={pair}
        vote={vote}
        onVote={n => setVote(pair.id, n)}
        onNext={goNext}
        onPrev={goPrev}
        canAdvance={vote !== undefined}
      />
    );
  } else {
    cardEl = (
      <ResultsCard
        pairs={pairs}
        votes={votes}
        onReset={reset}
        onPrev={goPrev}
      />
    );
  }

  return (
    <>
      <ProgressStrip
        totalCards={totalCards}
        cardIndex={cardIndex}
        pairsCount={pairs.length}
      />
      <div key={cardIndex} className="animate-fade-in">
        {cardEl}
      </div>
    </>
  );
}
