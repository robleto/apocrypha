import { getDeities } from '@/lib/parseDeities';
import DivineTimeline from '@/components/DivineTimeline';
import Link from 'next/link';

export const metadata = {
  title: 'The Divine Timeline — The Apocrypha',
  description: 'How fictional gods have changed across a century of storytelling.',
};

export interface DecadeData {
  decade: string;
  Good: number;
  Evil: number;
  Neutral: number;
  Ambiguous: number;
  Unknown: number;
  total: number;
  cosmicPct: number;
}

function buildTimelineData(deities: ReturnType<typeof getDeities>): DecadeData[] {
  const byDecade: Record<number, DecadeData & { cosmicCount: number }> = {};

  for (const d of deities) {
    const year = parseInt(d.yearIntroduced);
    if (!year || year < 1910 || year > 2029) continue;
    const dec = Math.floor(year / 10) * 10;
    if (!byDecade[dec]) {
      byDecade[dec] = { decade: `${dec}s`, Good: 0, Evil: 0, Neutral: 0, Ambiguous: 0, Unknown: 0, total: 0, cosmicCount: 0, cosmicPct: 0 };
    }
    byDecade[dec].total++;

    const scale = d.scale.toLowerCase();
    if (['cosmic', 'multiversal', 'omniverse', 'beyond comprehension'].some(x => scale.includes(x))) {
      byDecade[dec].cosmicCount++;
    }

    switch (d.alignmentNorm) {
      case 'Good': byDecade[dec].Good++; break;
      case 'Evil': byDecade[dec].Evil++; break;
      case 'Neutral': byDecade[dec].Neutral++; break;
      case 'Ambiguous': byDecade[dec].Ambiguous++; break;
      default: byDecade[dec].Unknown++;
    }
  }

  return Object.entries(byDecade)
    .sort((a, b) => +a[0] - +b[0])
    .map(([, v]) => ({
      decade: v.decade,
      Good: v.Good,
      Evil: v.Evil,
      Neutral: v.Neutral,
      Ambiguous: v.Ambiguous,
      Unknown: v.Unknown,
      total: v.total,
      cosmicPct: v.total > 0 ? Math.round((v.cosmicCount / v.total) * 100) : 0,
    }));
}

export default function TimelinePage() {
  const deities = getDeities();
  const data = buildTimelineData(deities);

  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12">

        {/* Nav */}
        <div className="mb-10">
          <Link href="/" className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase">
            ← The Apocrypha
          </Link>
        </div>

        {/* Header */}
        <header className="mb-4">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
            A Century of Fictional Divinity
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-5 leading-tight">
            The Divine Timeline
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-2xl leading-relaxed">
            Greek gods had affairs and grudges. Modern fictional gods don't know we exist.
            Something changed — and the data shows when.
          </p>
        </header>

        <div className="divider-divine mb-10 max-w-sm" />

        <DivineTimeline data={data} />

        {/* Annotations / essay layer */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              era: '1910s–1950s',
              label: 'The Cosmic Horror Era',
              body: 'Lovecraft defines the template: gods as vast, indifferent, and hostile to human sanity. Not evil so much as simply beyond us.',
              color: 'border-infernal/40 text-infernal-light',
            },
            {
              era: '1960s–1970s',
              label: 'Mythology Revival',
              body: 'Tolkien\'s pantheon, D&D\'s structured tiers, and the rise of sword-and-sorcery bring Good gods back. Divine alignment diversifies.',
              color: 'border-divine/40 text-divine',
            },
            {
              era: '1980s–1990s',
              label: 'Gods Go Mainstream',
              body: 'Comics, early video games, and anime multiply the canon. Ambiguous gods emerge — powerful, morally complex, no longer categorically Good or Evil.',
              color: 'border-arcane/40 text-arcane-light',
            },
            {
              era: '2000s–2020s',
              label: 'The Franchise Era',
              body: 'Volume explodes. God of War, FFXIV, Dark Souls, Marvel. The dominant arc: gods must be killed for humans to be free. Church attendance in the West declines.',
              color: 'border-ethereal/40 text-ethereal-light',
            },
          ].map(({ era, label, body, color }) => (
            <div key={era} className={`border ${color.split(' ')[0]} bg-void-900/60 rounded-lg p-5`}>
              <p className="font-mono text-xs text-parchment-muted mb-1 uppercase tracking-wider">{era}</p>
              <h3 className={`font-display text-base mb-2 ${color.split(' ')[1]}`}>{label}</h3>
              <p className="font-body text-sm text-parchment-dark leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <p className="font-body italic text-parchment-muted text-sm max-w-xl mx-auto">
            The spiritual impulse didn't disappear. It migrated — from pews into pixels, from prayers into playthroughs.
          </p>
        </div>

      </div>
    </div>
  );
}
