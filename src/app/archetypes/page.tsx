import { getDeities } from '@/lib/parseDeities';
import Link from 'next/link';
import type { Deity } from '@/lib/types';

export const metadata = {
  title: 'Divine Archetypes — The Apocrypha',
  description: 'The five recurring shapes of fictional godhood — and the modern anxieties behind each.',
};

// Color rule: archetype name gets alignment-adjacent color as identity signal.
// Glyph, border, and blockquote are all neutral void — color only on the name.
interface Archetype {
  name: string;
  glyph: string;
  definition: string;
  anxiety: string;
  nameColor: string; // alignment color applied to name only
  slugs: string[];
}

const ARCHETYPES: Archetype[] = [
  {
    name: 'The Devourer',
    glyph: '◉',
    definition: 'Cosmic hunger given form. Not evil by intent — simply vast, and indifferent to whether you survive the encounter. Existence itself is the threat.',
    anxiety: 'The universe doesn\'t care about us. We are not the point.',
    nameColor: 'text-infernal-light',
    slugs: ['cthulhu', 'galactus', 'azathoth', 'yog-sothoth', 'shub-niggurath', 'the-great-devourer', 'amatsu-mikaboshi'],
  },
  {
    name: 'The Absent Creator',
    glyph: '○',
    definition: 'Built everything, then left. The universe runs on their design but they offer no guidance, no intervention, no answer to prayer. Worship is a message with no recipient.',
    anxiety: 'We were made and then abandoned. The silence is the answer.',
    nameColor: 'text-divine',
    slugs: ['eru-ilvatar', 'the-one-above-all', 'the-presence', 'the-beyond-realm-entity', 'atum', 'the-beyond-realm'],
  },
  {
    name: 'The Tyrant',
    glyph: '◈',
    definition: 'Power used to subjugate rather than protect. Must be overthrown for humanity to flourish. Their divinity is the obstacle — killing them is the act of liberation.',
    anxiety: 'Authority is not legitimate. Power exists to be challenged.',
    nameColor: 'text-arcane-light',
    slugs: ['yaldabaoth', 'chakravartin', 'zeus-god-of-war', 'nayru', 'the-idea-of-evil', 'bhunivelze', 'deus-xenogears'],
  },
  {
    name: 'The Broken God',
    glyph: '◌',
    definition: 'Once worshipped. Now fading — diminished by disbelief, wounded by history, reduced to survival. Their power was always contingent on being remembered.',
    anxiety: 'Belief is the only thing that makes anything real. Lose it and even gods dissolve.',
    nameColor: 'text-ethereal-light',
    slugs: ['mr-wednesday', 'anansi', 'baldur-god-of-war', 'hades-supergiant', 'the-old-gods-discworld'],
  },
  {
    name: 'The Trickster',
    glyph: '◎',
    definition: 'Neither good nor evil — a necessary disruption. Operates at the edges of divine order, exposing its rigidity. The chaos they cause reveals what order was hiding.',
    anxiety: 'Structure lies. The most honest force in any system is the one that breaks it.',
    nameColor: 'text-parchment',
    slugs: ['loki-marvel', 'anansi', 'discord', 'coyote', 'hermes'],
  },
];

function findExamples(deities: Deity[], slugs: string[]): Deity[] {
  return slugs
    .map(s => deities.find(d => d.slug === s || d.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-') === s))
    .filter((d): d is Deity => !!d)
    .slice(0, 4);
}

export default function ArchetypesPage() {
  const deities = getDeities();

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
            Patterns in the Divine
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light mb-5 leading-tight">
            Divine Archetypes
          </h1>
          <p className="text-parchment-dark font-body text-lg max-w-2xl leading-relaxed">
            Across 316 entities and a century of storytelling, five shapes keep recurring.
            Not genres — <em>anxieties</em>. Each archetype is a question fiction can't stop asking.
          </p>
        </header>

        <div className="divider-divine mb-12 max-w-sm" />

        <div className="space-y-6">
          {ARCHETYPES.map((archetype) => {
            const examples = findExamples(deities, archetype.slugs);
            return (
            <div key={archetype.name} className="border border-void-700/40 rounded-xl bg-void-900/60 overflow-hidden">
                <div className="p-6 sm:p-8">
                  <div className="flex items-start gap-5">
                    {/* Glyph — neutral, structural role only */}
                    <span className="font-mono text-3xl shrink-0 mt-1 text-parchment-muted">
                      {archetype.glyph}
                    </span>

                    <div className="flex-1 min-w-0">
                      {/* Name — alignment-adjacent color is the one signal per component */}
                      <h2 className={`font-display text-2xl sm:text-3xl mb-3 ${archetype.nameColor}`}>
                        {archetype.name}
                      </h2>

                      {/* Definition */}
                      <p className="font-body text-base text-parchment leading-relaxed mb-4 max-w-2xl">
                        {archetype.definition}
                      </p>

                      {/* Examples from archive */}
                      {examples.length > 0 && (
                        <div className="mb-5">
                          <p className="text-xs font-mono uppercase tracking-widest text-parchment-muted mb-3">
                            In the Archive
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {examples.map(d => (
                              <div
                                key={d.slug}
                                className="bg-void-800/60 border border-void-600/40 rounded-lg px-3 py-2"
                              >
                                {/* Example deity names inherit the archetype name color for cohesion */}
                                <p className={`font-display text-sm ${archetype.nameColor}`}>{d.name}</p>
                                <p className="font-body text-xs text-parchment-muted italic">{d.franchise}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Anxiety — neutral blockquote, void border, parchment text */}
                      <div className="border-l-2 border-void-600/60 pl-4">
                        <p className="font-body text-sm italic leading-relaxed text-parchment-muted">
                          "{archetype.anxiety}"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 bg-void-900/40 border border-void-700/30 rounded-lg p-6">
          <p className="font-body text-parchment-dark text-sm leading-relaxed max-w-2xl">
            <span className="text-parchment font-medium">A note on overlap: </span>
            most fictional deities carry more than one archetype. Cthulhu is a Devourer with traits of the Absent Creator.
            Loki is a Trickster who becomes Broken. The archetypes aren't categories — they're pressures.
            A god becomes interesting when two of them are pulling in opposite directions.
          </p>
        </div>

      </div>
    </div>
  );
}
