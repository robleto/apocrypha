import Link from 'next/link';

export const metadata = {
  title: 'Then & Now — The Apocrypha',
  description: 'Ancient pantheons vs. their fictional descendants. What changed, and why it matters.',
};

interface Pair {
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
}

const PAIRS: Pair[] = [
  {
    ancient: {
      name: 'Zeus',
      pantheon: 'Greek',
      domain: 'Sky, Thunder, Law',
      nature: 'Capricious king. Had affairs, bore grudges, played favorites. Feared but also petitioned. Could be tricked, bargained with, or angered into regret.',
      humanDimension: 'He wanted things. He lusted, schemed, and occasionally showed mercy. You could reason with him — poorly, but possible.',
    },
    modern: {
      name: 'Zeus (God of War)',
      franchise: 'God of War',
      whatBecame: 'Paranoid tyrant. Killed by his own son to liberate humanity. Not flawed — simply evil. The relationship collapses into a boss fight.',
    },
    shift: 'From capricious father to obstacle. Ancient Zeus was the law even when he broke it. Modern Zeus is the law as a lie.',
  },
  {
    ancient: {
      name: 'Odin',
      pantheon: 'Norse',
      domain: 'Wisdom, War, Death, Poetry',
      nature: 'Hung himself from Yggdrasil for nine days to gain the runes. Sacrificed one eye for a drink from the well of wisdom. A god of self-cost.',
      humanDimension: 'Obsessed with preventing Ragnarök, knowing he couldn\'t. The tragedy was always built in. He prepared, then lost anyway.',
    },
    modern: {
      name: 'Mr. Wednesday',
      franchise: 'American Gods',
      whatBecame: 'Con man. Manipulative, fading, desperate for relevance in a country that replaced him with credit cards and screens. Still scheming — but the stakes are just his own survival.',
    },
    shift: 'From tragic wisdom to a grift. The self-sacrifice is gone. What remains is the cunning, stripped of its reason for being.',
  },
  {
    ancient: {
      name: 'Thor',
      pantheon: 'Norse',
      domain: 'Thunder, Strength, Protection of Mankind',
      nature: 'Blunt, loyal, not especially wise. Drove a chariot pulled by goats. Ate enormously. Drank competitively. Fought giants to protect ordinary people.',
      humanDimension: 'He liked humans and wasn\'t subtle about it. A working god — not a king, not a philosopher, just reliably there.',
    },
    modern: {
      name: 'Thor (Marvel)',
      franchise: 'Marvel / MCU',
      whatBecame: 'Superhero with daddy issues. The giant-slaying is now set-piece action. The protection of mankind is now franchise scaffolding. The goats are a joke.',
    },
    shift: 'From protector to protagonist. Ancient Thor\'s power was in service of something. Modern Thor\'s power is the point.',
  },
  {
    ancient: {
      name: 'Loki',
      pantheon: 'Norse',
      domain: 'Chaos, Shape-shifting, Trickery',
      nature: 'Neither good nor evil — genuinely ambiguous. Helped the gods as often as he endangered them. His punishment (bound beneath the earth, venom dripping on his face) was the gods\' doing, not his nature.',
      humanDimension: 'He was the complication the pantheon needed. Without him, things were too ordered. With him, things were survivable but costly.',
    },
    modern: {
      name: 'Loki (Marvel)',
      franchise: 'Marvel / MCU',
      whatBecame: 'Redeemable villain. The ambiguity is flattened into an arc: villain, anti-hero, sacrifice, Disney+ series. The chaos becomes a personality type rather than a cosmological function.',
    },
    shift: 'From necessary disruption to sympathetic antagonist. We kept the mischief, lost the point of it.',
  },
  {
    ancient: {
      name: 'Anubis',
      pantheon: 'Egyptian',
      domain: 'Death, Embalming, the Weighing of the Heart',
      nature: 'Judge, not executioner. Weighed your heart against a feather. The standard was ma\'at — truth, balance, right action. Fail and you were devoured. Pass and you moved on.',
      humanDimension: 'He was fair in a way most things aren\'t. Death under Anubis had a moral logic to it. You were accountable.',
    },
    modern: {
      name: 'Death Gods (collective)',
      franchise: 'Various',
      whatBecame: 'Antagonists, brooding figures, collectors of souls. The judgment is stripped away. What remains is the aesthetic of death — skull face, dark robes — divorced from any moral framework.',
    },
    shift: 'From cosmic judge to vibe. Ancient death gods meant something about how you lived. Modern ones are mostly art direction.',
  },
  {
    ancient: {
      name: 'Ares',
      pantheon: 'Greek',
      domain: 'War, Violence, Courage',
      nature: 'Not popular among the Olympians — even they found him excessive. But he represented something real: that war exists, that violence is a force, that courage and brutality are the same impulse.',
      humanDimension: 'He was honest about what he was. He didn\'t pretend war was noble. That discomfort was the point.',
    },
    modern: {
      name: 'Ares (DC / Wonder Woman)',
      franchise: 'DC Comics / Film',
      whatBecame: 'Villain with a plan. Manipulates humanity into war for personal power. Ancient Ares didn\'t need to manipulate anyone — war is human nature. Modern Ares makes war an external force, something done to us.',
    },
    shift: 'From uncomfortable mirror to external threat. We stopped owning war and started blaming a god for it.',
  },
];

// Structural borders are uniform void — alignment colors appear only on the pantheon label text.
// This preserves the identity signal without coloring the entire card frame.
const PANTHEON_COLORS: Record<string, string> = {
  Greek: 'text-ethereal-light',
  Norse:  'text-divine',
  Egyptian: 'text-arcane-light',
};

export default function ContrastPage() {
  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12">

        <div className="mb-10">
          <Link href="/" className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase">
            ← The Apocrypha
          </Link>
        </div>

        <header className="mb-4">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
            Ancient vs. Modern
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-5 leading-tight">
            Then & Now
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-2xl leading-relaxed">
            The ancient gods weren't simpler — they were messier. Flawed, petty, lustful, inconsistent.
            Fiction inherited their names and then smoothed them into something easier to sell.
            Here's what was lost in translation.
          </p>
        </header>

        <div className="divider-divine mb-12 max-w-sm" />

        <div className="space-y-8">
          {PAIRS.map((pair) => {
            // labelClass = pantheon text color only; border is always uniform void
          const labelClass = PANTHEON_COLORS[pair.ancient.pantheon] ?? 'text-parchment-muted';
            return (
              <div key={pair.ancient.name} className="border border-void-700/40 rounded-xl overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2">

                  {/* Ancient */}
                  <div className="p-6 sm:p-8 bg-void-900/80 border-b sm:border-b-0 sm:border-r border-void-700/40">
                    <div className="flex items-center gap-2 mb-4">
                      <span className={`text-xs font-mono uppercase tracking-widest ${labelClass}`}>
                        {pair.ancient.pantheon}
                      </span>
                      <span className="text-parchment-muted/40 text-xs">·</span>
                      <span className="text-xs font-mono text-parchment-muted">Ancient</span>
                    </div>
                    <h2 className="font-display text-2xl text-parchment-light mb-1">{pair.ancient.name}</h2>
                    <p className={`text-xs font-mono mb-4 ${labelClass} opacity-70`}>{pair.ancient.domain}</p>
                    <p className="font-body text-sm text-parchment-dark leading-relaxed mb-3">
                      {pair.ancient.nature}
                    </p>
                    <p className={`font-body text-sm italic leading-relaxed ${labelClass} opacity-80`}>
                      "{pair.ancient.humanDimension}"
                    </p>
                  </div>

                  {/* Modern */}
                  <div className="p-6 sm:p-8 bg-void-800/40">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs font-mono uppercase tracking-widest text-parchment-muted">
                        {pair.modern.franchise}
                      </span>
                      <span className="text-parchment-muted/40 text-xs">·</span>
                      <span className="text-xs font-mono text-parchment-muted">Modern</span>
                    </div>
                    <h2 className="font-display text-2xl text-parchment-light mb-1">{pair.modern.name}</h2>
                    <div className="h-[1.125rem] mb-4" /> {/* align with domain row */}
                    <p className="font-body text-sm text-parchment-dark leading-relaxed">
                      {pair.modern.whatBecame}
                    </p>
                  </div>
                </div>

                {/* Shift observation */}
                <div className="px-6 sm:px-8 py-4 bg-void-950/60 border-t border-void-700/30">
                  <p className="font-body text-sm text-parchment-muted leading-relaxed">
                    <span className="text-parchment-dark font-medium not-italic">The shift: </span>
                    {pair.shift}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="font-body italic text-parchment-muted text-sm max-w-xl mx-auto">
            We didn't stop imagining gods. We stopped imagining gods who needed anything from us.
          </p>
        </div>

      </div>
    </div>
  );
}
