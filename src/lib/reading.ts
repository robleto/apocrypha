import type { Deity } from './types';

export interface PantheonReading {
  title: string;
  summary: string;
  alignmentVerdict: string;
  domainVerdict: string;
  tierVerdict: string;
  statusVerdict: string;
  closingLine: string;
  stats: {
    dominantAlignment: string;
    dominantDomain: string;
    avgPower: string;
    statusMix: string;
  };
}

function dominant<T extends string>(items: T[]): T {
  const counts: Record<string, number> = {};
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as T ?? items[0];
}

function topDomains(deities: Deity[]): string[] {
  const words: Record<string, number> = {};
  for (const d of deities) {
    for (const part of d.domain.split(/[,/]/)) {
      const w = part.trim().toLowerCase();
      if (w.length > 2) words[w] = (words[w] ?? 0) + 1;
    }
  }
  return Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => w);
}

const ALIGNMENT_READINGS: Record<string, { verdict: string; title: string }> = {
  Good: {
    title: 'The Faithful Optimist',
    verdict: 'Your pantheon skews toward the light — gods who protect, build, and intervene on behalf of the living. You still believe divinity can be on your side.',
  },
  Evil: {
    title: 'The Honest Pessimist',
    verdict: 'You\'ve assembled gods who don\'t pretend. Power is amoral, darkness is real, and you\'d rather worship something honest about what the universe is than something falsely comforting.',
  },
  Neutral: {
    title: 'The Cosmic Pragmatist',
    verdict: 'Balance is your instinct. Your gods hold the line rather than take sides. You understand that order and chaos need each other, and you\'ve chosen the gods who know it too.',
  },
  Ambiguous: {
    title: 'The Comfortable Contrarian',
    verdict: 'You\'re drawn to gods who resist easy categorization. Morally complex, contextually motivated, never fully trusted. You find clarity suspicious.',
  },
  Unknown: {
    title: 'The Void-Gazer',
    verdict: 'Your chosen gods resist classification — ancient, uncertain, beyond the vocabulary of Good and Evil. You\'re comfortable not knowing what you\'re dealing with.',
  },
};

const TIER_READINGS: Record<string, string> = {
  high: 'Your pantheon reaches for the absolute — Supreme Gods, Cosmic Entities, powers that predate the universe. You don\'t want a god who notices you. You want one who defines the terms of existence.',
  mid: 'You\'ve chosen gods at the level of the world — powerful enough to matter, present enough to interact with. A working relationship with divinity, not a spectator sport.',
  low: 'Your gods are close. Demigods, spirits, ascended mortals — divine, but not distant. You want a god who has skin in the game. Maybe even one who\'s been where you are.',
};

const STATUS_READINGS: Record<string, string> = {
  Active: 'Every god in your pantheon still moves. This is a living spirituality — present tense, intervention possible, no nostalgia required.',
  Dead: 'You collect fallen gods. There\'s something in the death of a deity — the fact that they could die at all — that you find more honest than immortality.',
  Dormant: 'Sleeping gods. Power without presence. You believe in something vast that isn\'t available right now. That requires a particular kind of patience.',
  mixed: 'Your pantheon spans the full arc — active, dormant, dead, departed. You\'re building history, not a staff roster.',
};

function tierGroup(deities: Deity[]): 'high' | 'mid' | 'low' {
  const HIGH = ['Supreme God', 'Outer God', 'Elder God', 'Great Old One', 'Cosmic Entity', 'Primordial'];
  const LOW = ['Demigod', 'Minor God', 'Ascended Mortal', 'Spirit', 'Shard'];
  const highCount = deities.filter(d => HIGH.includes(d.tier)).length;
  const lowCount = deities.filter(d => LOW.includes(d.tier)).length;
  if (highCount > deities.length / 2) return 'high';
  if (lowCount > deities.length / 2) return 'low';
  return 'mid';
}

function statusGroup(deities: Deity[]): string {
  const statuses = deities.map(d => d.statusNorm);
  const unique = new Set(statuses);
  if (unique.size === 1) return statuses[0];
  return 'mixed';
}

export function generateReading(deities: Deity[]): PantheonReading {
  if (deities.length === 0) {
    return {
      title: 'The Empty Altar',
      summary: 'You haven\'t chosen any gods yet.',
      alignmentVerdict: '',
      domainVerdict: '',
      tierVerdict: '',
      statusVerdict: '',
      closingLine: 'Start collecting deities from the archive.',
      stats: { dominantAlignment: '—', dominantDomain: '—', avgPower: '—', statusMix: '—' },
    };
  }

  const domAlign = dominant(deities.map(d => d.alignmentNorm));
  const alignReading = ALIGNMENT_READINGS[domAlign] ?? ALIGNMENT_READINGS.Unknown;
  const tier = tierGroup(deities);
  const statusKey = statusGroup(deities);
  const domains = topDomains(deities);
  const domainStr = domains.length > 0
    ? domains.map(d => d.charAt(0).toUpperCase() + d.slice(1)).join(', ')
    : 'varied';

  const domainVerdict = `Your gods cluster around ${domainStr}. These aren't random choices — they're the tensions you keep returning to.`;

  const statusReading = STATUS_READINGS[statusKey] ?? STATUS_READINGS.mixed;

  const statusCounts = deities.reduce<Record<string, number>>((acc, d) => {
    acc[d.statusNorm] = (acc[d.statusNorm] ?? 0) + 1;
    return acc;
  }, {});
  const statusMix = Object.entries(statusCounts).map(([k, v]) => `${v} ${k}`).join(', ');

  const CLOSERS = [
    'Every pantheon is a self-portrait.',
    'You didn\'t find these gods. They found you.',
    'A strange theology. But it\'s yours.',
    'Nobody builds a pantheon like this by accident.',
    'The gods you choose say more than the ones you avoid.',
  ];
  const closingLine = CLOSERS[deities.length % CLOSERS.length];

  return {
    title: alignReading.title,
    summary: `A pantheon of ${deities.length}. ${alignReading.verdict}`,
    alignmentVerdict: alignReading.verdict,
    domainVerdict,
    tierVerdict: TIER_READINGS[tier],
    statusVerdict: statusReading,
    closingLine,
    stats: {
      dominantAlignment: domAlign,
      dominantDomain: domainStr,
      avgPower: tier === 'high' ? 'Cosmic' : tier === 'mid' ? 'Worldly' : 'Intimate',
      statusMix,
    },
  };
}
