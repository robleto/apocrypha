import type { Deity } from './types';

// Deterministic hash from string seed
export function seededRng(seed: string) {
  let h = 5381;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return () => {
    h ^= h >>> 16;
    h = (Math.imul(h, 0x45d9f3b)) | 0;
    h ^= h >>> 16;
    return (h >>> 0) / 0x100000000;
  };
}

export const SIGIL_COLOR: Record<string, string> = {
  Good:      '#D4AF37',
  Evil:      '#C0392B',
  Neutral:   '#3B82C4',
  Ambiguous: '#9333EA',
  Unknown:   '#8B7D6B',
};

// Star polygon points string
export function starPoints(
  cx: number, cy: number,
  outerR: number, innerR: number,
  n: number, rotation = 0
): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const angle = (i * Math.PI / n) - Math.PI / 2 + rotation;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

// Regular polygon points string
export function polygonPoints(
  cx: number, cy: number,
  r: number, n: number, rotation = 0
): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const angle = (i * 2 * Math.PI / n) - Math.PI / 2 + rotation;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

export interface SigilDot { x: number; y: number; r: number }

export function scatteredDots(seed: string, n: number, minR: number, maxR: number, cx: number, cy: number): SigilDot[] {
  const rng = seededRng(seed + '-dots');
  const dots: SigilDot[] = [];
  for (let i = 0; i < n; i++) {
    const angle = rng() * Math.PI * 2;
    const radius = minR + rng() * (maxR - minR);
    dots.push({
      x: parseFloat((cx + radius * Math.cos(angle)).toFixed(2)),
      y: parseFloat((cy + radius * Math.sin(angle)).toFixed(2)),
      r: parseFloat((0.8 + rng() * 1.2).toFixed(2)),
    });
  }
  return dots;
}

export interface SigilConfig {
  color: string;
  points: number;
  centerStyle: 'cross' | 'ring' | 'dot' | 'radiate';
  dots: SigilDot[];
  innerRotation: number;
  hasDoubleRing: boolean;
}

// Sigils are pure identity marks — unique crests for each deity.
// Only alignment color carries meaning. Everything else is seeded variation.
export function buildSigilConfig(deity: Deity): SigilConfig {
  const rng = seededRng(deity.slug);
  const color = SIGIL_COLOR[deity.alignmentNorm] ?? SIGIL_COLOR.Unknown;

  // All shape variation comes from the seed — no data encoding
  const pointsChoice = [4, 5, 6, 6, 7, 8];
  const points = pointsChoice[Math.floor(rng() * pointsChoice.length)];

  const centerStyles: SigilConfig['centerStyle'][] = ['cross', 'ring', 'dot', 'radiate'];
  const centerStyle = centerStyles[Math.floor(rng() * centerStyles.length)];

  const dots = scatteredDots(deity.slug, 3 + Math.floor(rng() * 4), 20, 30, 50, 50);
  const innerRotation = (rng() - 0.5) * 0.8;
  const hasDoubleRing = rng() > 0.55;

  return { color, points, centerStyle, dots, innerRotation, hasDoubleRing };
}
