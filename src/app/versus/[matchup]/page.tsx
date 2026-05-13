import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getDeities } from '@/lib/parseDeities';
import VersusMatchup from '@/components/VersusMatchup';
import type { Deity } from '@/lib/types';

export const dynamic = 'force-dynamic';

function parseMatchup(
  matchup: string,
  deities: Deity[]
): { a: Deity; b: Deity } | null {
  const slugSet = new Set(deities.map(d => d.slug));
  const positions: number[] = [];
  let idx = matchup.indexOf('-vs-');
  while (idx !== -1) {
    positions.push(idx);
    idx = matchup.indexOf('-vs-', idx + 1);
  }
  for (const pos of positions) {
    const slugA = matchup.slice(0, pos);
    const slugB = matchup.slice(pos + 4);
    if (slugSet.has(slugA) && slugSet.has(slugB) && slugA !== slugB) {
      const a = deities.find(d => d.slug === slugA)!;
      const b = deities.find(d => d.slug === slugB)!;
      return { a, b };
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: { matchup: string };
}) {
  const deities = getDeities();
  const pair = parseMatchup(params.matchup, deities);
  if (!pair) return { title: 'Matchup — The Apocrypha' };
  return {
    title: `${pair.a.name} vs ${pair.b.name} — The Apocrypha`,
    description: `Who would win in a fight between ${pair.a.name} (${pair.a.franchise}) and ${pair.b.name} (${pair.b.franchise})? The Apocrypha judges.`,
  };
}

export default function MatchupPage({
  params,
}: {
  params: { matchup: string };
}) {
  const deities = getDeities();
  const pair = parseMatchup(params.matchup, deities);
  if (!pair) notFound();

  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div className="mb-8">
          <Link
            href="/versus"
            className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase"
          >
            ← Choose a new matchup
          </Link>
        </div>

        <VersusMatchup deityA={pair.a} deityB={pair.b} />
      </div>
    </div>
  );
}
