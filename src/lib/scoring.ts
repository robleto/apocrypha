import type { Deity } from './types';

const TIER_POWER: Record<string, number> = {
  'Supreme God':          96,
  'Outer God':            93,
  'Elder God':            90,
  'Great Old One':        86,
  'Cosmic Entity':        82,
  'Primordial':           79,
  'Pantheon (Group Entry)': 70,
  'God':                  64,
  'Goddess':              64,
  'God (Paired)':         62,
  'Demon God':            58,
  'Fallen God':           52,
  'Demigod':              44,
  'Ascended Mortal':      38,
  'Minor God':            32,
  'False God':            26,
  'Spirit':               28,
  'Self-Proclaimed God':  22,
  'Shard':                18,
};

const SCALE_BONUS: Record<string, number> = {
  'Beyond Comprehension': 5,
  'Multiversal':          4,
  'Cosmic':               3,
  'Planetary':            1,
  'Mortal-Passing':      -10,
};

const STATUS_MODIFIER: Record<string, number> = {
  'Active':     0,
  'Dormant':   -7,
  'Imprisoned':-5,
  'Departed':  -9,
  'Dead':      -15,
  'Unknown':   -3,
};

function mediumNotoriety(medium: string): number {
  const m = medium.toLowerCase();
  if (m.includes('film')) return 28;
  if (m.includes('comics')) return 24;
  if (m.includes('animated tv') || m.includes('cartoon')) return 20;
  if (m.includes('animated film') || m.includes('toyline')) return 18;
  if (m.includes('tv series') || m.includes('television')) return 17;
  if (m.includes('manga') || m.includes('anime')) return 14;
  if (m.includes('video game')) return 13;
  if (m.includes('tabletop')) return 10;
  if (m.includes('novel')) return 11;
  if (m.includes('short story') || m.includes('prose')) return 8;
  return 8;
}

function yearLongevity(year: string): number {
  const y = parseInt(year);
  if (!y) return 0;
  if (y < 1940) return 20;
  if (y < 1960) return 16;
  if (y < 1980) return 12;
  if (y < 2000) return 8;
  if (y < 2010) return 4;
  return 2;
}

export interface ScoredDeity extends Deity {
  powerScore: number;
  notorietyScore: number;
  combinedScore: number;
}

export function scoreDeity(d: Deity): ScoredDeity {
  // Combat power
  const tierBase = TIER_POWER[d.tier] ?? 30;
  const scaleBonus = SCALE_BONUS[d.scale] ?? 0;
  const statusMod = STATUS_MODIFIER[d.statusNorm] ?? 0;
  const powerScore = Math.min(100, Math.max(1, tierBase + scaleBonus + statusMod));

  // Notoriety
  const mediumBase = mediumNotoriety(d.mediumOrigin);
  const longevity = yearLongevity(d.yearIntroduced);
  const confidenceBonus = d.confidence === 'Verified' ? 18 : 8;
  const aliasBonus = d.aliases.split(',').length > 2 ? 5 : d.aliases ? 2 : 0;
  const notorietyScore = Math.min(100, Math.max(1, mediumBase + longevity + confidenceBonus + aliasBonus));

  const combinedScore = Math.round((powerScore + notorietyScore) / 2);

  return { ...d, powerScore, notorietyScore, combinedScore };
}

export function scoreAll(deities: Deity[]): ScoredDeity[] {
  return deities.map(scoreDeity).sort((a, b) => b.combinedScore - a.combinedScore);
}
