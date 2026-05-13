import { Suspense } from 'react';
import Link from 'next/link';
import { getDeities } from '@/lib/parseDeities';
import VersusPicker from '@/components/VersusPicker';

export const metadata = {
  title: 'Versus — The Apocrypha',
  description:
    'Pick any two fictional deities. Find out who wins, why, and how the fight plays out.',
};

// A handful of curated seed matchups by slug pair.
// Each pair is rendered only if both deities exist in the dataset.
const SEED_MATCHUPS: { slugA: string; slugB: string; teaser: string }[] = [
  { slugA: 'cthulhu', slugB: 'galactus', teaser: 'Sea sleeper vs world-eater' },
  { slugA: 'the-one-above-all', slugB: 'the-presence', teaser: 'Marvel supreme vs DC supreme' },
  { slugA: 'loki-marvel', slugB: 'nyarlathotep', teaser: 'Trickster vs crawling chaos' },
  { slugA: 'azathoth', slugB: 'aslan', teaser: 'Daemon-sultan vs the lion' },
];

export default function VersusLandingPage() {
  const deities = getDeities();
  const slugSet = new Set(deities.map(d => d.slug));
  const picker = deities.map(d => ({
    slug: d.slug,
    name: d.name,
    franchise: d.franchise,
    tier: d.tier,
    alignmentNorm: d.alignmentNorm,
  }));

  const matchupExists = (a: string, b: string) => slugSet.has(a) && slugSet.has(b);
  const validSeeds = SEED_MATCHUPS.filter(m => matchupExists(m.slugA, m.slugB)).map(m => {
    const a = deities.find(d => d.slug === m.slugA)!;
    const b = deities.find(d => d.slug === m.slugB)!;
    return { ...m, a, b };
  });

  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12">
        <div className="mb-10">
          <Link
            href="/"
            className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase"
          >
            ← The Apocrypha
          </Link>
        </div>

        <header className="mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
            Versus
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-5 leading-tight">
            Pick two. Find out who wins.
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-2xl leading-relaxed">
            Two fictional deities, one hypothetical question. The oracle considers power, domain,
            status, and story — and renders a verdict.
          </p>
        </header>

        <div className="divider-divine mb-10 max-w-sm" />

        <Suspense
          fallback={
            <div className="rounded-xl border border-void-700/40 bg-void-900/40 p-6 text-center">
              <p className="font-body italic text-parchment-muted text-sm">
                Loading the picker…
              </p>
            </div>
          }
        >
          <VersusPicker deities={picker} />
        </Suspense>

        {validSeeds.length > 0 && (
          <div className="mt-14">
            <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-4">
              Or try one of these
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {validSeeds.map(m => (
                <Link
                  key={`${m.slugA}-vs-${m.slugB}`}
                  href={`/versus/${m.slugA}-vs-${m.slugB}`}
                  className="group rounded-xl border border-void-700/50 bg-void-900/60 p-5 hover:border-parchment-muted/30 hover:bg-void-900/80 transition-colors"
                >
                  <p className="text-xs font-mono uppercase tracking-[0.2em] text-parchment-muted/70 mb-2 group-hover:text-parchment-muted transition-colors">
                    {m.teaser}
                  </p>
                  <p className="font-display text-lg text-parchment-light leading-tight">
                    {m.a.name}{' '}
                    <span className="text-parchment-muted italic font-body text-base">vs</span>{' '}
                    {m.b.name}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
