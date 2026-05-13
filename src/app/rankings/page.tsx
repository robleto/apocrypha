import { getDeities } from '@/lib/parseDeities';
import { scoreAll } from '@/lib/scoring';
import PowerRankings from '@/components/PowerRankings';
import Link from 'next/link';

export const metadata = {
  title: 'Power Rankings — The Apocrypha',
  description: 'Who would win? Every fictional deity ranked by notoriety and combat power.',
};

export default function RankingsPage() {
  const deities = getDeities();
  const scored = scoreAll(deities);

  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12">

        <div className="mb-10">
          <Link href="/" className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase">
            ← The Apocrypha
          </Link>
        </div>

        <header className="mb-4">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
            Power Rankings
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-5 leading-tight">
            Who would actually win?
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-2xl leading-relaxed">
            Two scores per deity. One for cultural weight — how many people know the name.
            One for raw power — who wins the fight. The interesting part is where they disagree.
          </p>
        </header>

        <div className="divider-divine mb-10 max-w-sm" />

        <PowerRankings scored={scored} />

      </div>
    </div>
  );
}
