import Link from 'next/link';
import ContrastDeck, { type Pair } from '@/components/ContrastDeck';

export const metadata = {
  title: 'Then & Now — The Apocrypha',
  description:
    'Ancient pantheons vs. their fictional descendants. What the canonical sources say. Where you land.',
};

const PAIRS: Pair[] = [
  {
    id: 'zeus',
    ancient: {
      name: 'Zeus',
      pantheon: 'Greek',
      domain: 'Sky, Thunder, Law',
      nature:
        'Capricious king. Had affairs, bore grudges, played favorites. Feared but also petitioned. Could be tricked, bargained with, or angered into regret.',
      humanDimension:
        'He wanted things. He lusted, schemed, and occasionally showed mercy. You could reason with him — poorly, but possible.',
    },
    modern: {
      name: 'Zeus (God of War)',
      franchise: 'God of War',
      whatBecame:
        'Paranoid tyrant. Killed by his own son to liberate humanity. Not flawed — simply evil. The relationship collapses into a boss fight.',
    },
    shift:
      'From capricious father to obstacle. Ancient Zeus was the law even when he broke it. Modern Zeus is the law as a lie.',
    hotTakeVerdict: 'lost',
    hotTakeReasoning:
      'The moral complication of a flawed king became a villain bar to clear. The reduction to "boss fight" is the giveaway.',
    sourceNotes: {
      preserved: [
        'Sky and thunder dominion',
        'Kingship over Olympus',
        'Anxiety about being overthrown by a son (Hesiod, Theogony 886–900)',
      ],
      dropped: [
        'Role as protector of xenia (guest-friendship) and punisher of oath-breakers',
        'Capacity for occasional mercy or negotiation',
        'Fatherhood of demigods (Heracles, Perseus) and the human ties they create',
      ],
      added: [
        'Pure tyranny framing',
        'Patricide-as-liberation (vs. the source\'s tragic cycle of generational overthrow)',
      ],
      sources: 'Hesiod, Theogony · Homer, Iliad · Apollodorus, Bibliotheca',
    },
  },
  {
    id: 'odin',
    ancient: {
      name: 'Odin',
      pantheon: 'Norse',
      domain: 'Wisdom, War, Death, Poetry',
      nature:
        "Hung himself from Yggdrasil for nine days to gain the runes. Sacrificed one eye for a drink from the well of wisdom. A god of self-cost.",
      humanDimension:
        "Obsessed with preventing Ragnarök, knowing he couldn't. The tragedy was always built in. He prepared, then lost anyway.",
    },
    modern: {
      name: 'Mr. Wednesday',
      franchise: 'American Gods',
      whatBecame:
        'Con man. Manipulative, fading, desperate for relevance in a country that replaced him with credit cards and screens. Still scheming — but the stakes are just his own survival.',
    },
    shift:
      'From tragic wisdom to a grift. The self-sacrifice is gone. What remains is the cunning, stripped of its reason for being.',
    hotTakeVerdict: 'lost',
    hotTakeReasoning:
      'The cunning survives. The cost — what made the cunning a virtue — does not. The trade is bad.',
    sourceNotes: {
      preserved: [
        'Old-man-traveler disguise (Grímnismál; Vafþrúðnismál)',
        'Cunning and schemes',
        'Foreknowledge of disaster he cannot prevent (Völuspá; Vafþrúðnismál)',
      ],
      dropped: [
        'Self-sacrifice for wisdom — hanging on Yggdrasil nine nights (Hávamál 138–141)',
        'The eye given at Mímir\'s well',
        'Domains of poetry, magic, and the dead',
        'Companions: ravens (Huginn, Muninn), wolves (Geri, Freki), Sleipnir',
      ],
      added: [
        'Personal survival as the primary stake (vs. cosmic Ragnarök stakes)',
        'Modern-American immigrant framing',
      ],
      sources: 'Prose Edda (Snorri Sturluson) · Poetic Edda · Hávamál · Völuspá',
    },
  },
  {
    id: 'thor',
    ancient: {
      name: 'Thor',
      pantheon: 'Norse',
      domain: 'Thunder, Strength, Protection of Mankind',
      nature:
        'Blunt, loyal, not especially wise. Drove a chariot pulled by goats. Ate enormously. Drank competitively. Fought giants to protect ordinary people.',
      humanDimension:
        "He liked humans and wasn't subtle about it. A working god — not a king, not a philosopher, just reliably there.",
    },
    modern: {
      name: 'Thor (Marvel)',
      franchise: 'Marvel / MCU',
      whatBecame:
        'Superhero with daddy issues. The giant-slaying is now set-piece action. The protection of mankind is now franchise scaffolding. The goats are a joke.',
    },
    shift:
      "From protector to protagonist. Ancient Thor's power was in service of something. Modern Thor's power is the point.",
    hotTakeVerdict: 'kept',
    hotTakeReasoning:
      'The spectacle obscures it, but the protector-of-humans function is genuinely intact. The working god survives under the franchise scaffold.',
    sourceNotes: {
      preserved: [
        'Mjölnir, the hammer (Skáldskaparmál: forged by the dwarves)',
        'Goat-drawn chariot — Tanngrisnir and Tanngnjóstr (Gylfaginning)',
        'Protector function against forces threatening humans/Midgard',
        'Strained partnership with Loki (Þrymskviða)',
      ],
      dropped: [
        'His wife Sif (largely absent or reduced)',
        'His consort Járnsaxa and most of his children',
        'The feasting culture — Thor ate an ox and eight salmon in a sitting (Þrymskviða)',
      ],
      added: [
        'Extended father-son drama with Odin (faint in source, vast in adaptation)',
        'A modern character arc of seeking personal worthiness',
      ],
      sources: 'Prose Edda · Þrymskviða · Hymiskviða · Skáldskaparmál',
    },
  },
  {
    id: 'loki',
    ancient: {
      name: 'Loki',
      pantheon: 'Norse',
      domain: 'Chaos, Shape-shifting, Trickery',
      nature:
        "Neither good nor evil — genuinely ambiguous. Helped the gods as often as he endangered them. His punishment (bound beneath the earth, venom dripping on his face) was the gods' doing, not his nature.",
      humanDimension:
        'He was the complication the pantheon needed. Without him, things were too ordered. With him, things were survivable but costly.',
    },
    modern: {
      name: 'Loki (Marvel)',
      franchise: 'Marvel / MCU',
      whatBecame:
        'Redeemable villain. The ambiguity is flattened into an arc: villain, anti-hero, sacrifice, Disney+ series. The chaos becomes a personality type rather than a cosmological function.',
    },
    shift:
      'From necessary disruption to sympathetic antagonist. We kept the mischief, lost the point of it.',
    hotTakeVerdict: 'lost',
    hotTakeReasoning:
      'A character arc replaces a cosmological role. The trickster as personality is much smaller than the trickster as necessary force.',
    sourceNotes: {
      preserved: [
        'Shape-shifting — Loki becomes mare, salmon, fly, elderly woman, falcon',
        'Trickster function: sometimes helping the gods, sometimes harming',
        'Bound-and-tortured punishment (Gylfaginning; Lokasenna)',
      ],
      dropped: [
        'His monstrous children: Hel (death-goddess), Fenrir (Odin-slaying wolf), Jörmungandr (world-serpent)',
        'Gender-fluidity — Loki bore Sleipnir as a mare (Gylfaginning)',
        'His role in Baldr\'s death — the most consequential act in Norse myth',
        'Blood-brotherhood with Odin (not familial relation to Thor)',
      ],
      added: [
        'Brotherhood with Thor (not in source)',
        'Sustained redemption arc',
      ],
      sources: 'Prose Edda (Gylfaginning, Skáldskaparmál) · Poetic Edda (Lokasenna, Þrymskviða)',
    },
  },
  {
    id: 'anubis',
    ancient: {
      name: 'Anubis',
      pantheon: 'Egyptian',
      domain: 'Death, Embalming, the Weighing of the Heart',
      nature:
        "Judge, not executioner. Weighed your heart against a feather. The standard was ma'at — truth, balance, right action. Fail and you were devoured. Pass and you moved on.",
      humanDimension:
        "He was fair in a way most things aren't. Death under Anubis had a moral logic to it. You were accountable.",
    },
    modern: {
      name: 'Death Gods (collective)',
      franchise: 'Various',
      whatBecame:
        'Antagonists, brooding figures, collectors of souls. The judgment is stripped away. What remains is the aesthetic of death — skull face, dark robes — divorced from any moral framework.',
    },
    shift:
      'From cosmic judge to vibe. Ancient death gods meant something about how you lived. Modern ones are mostly art direction.',
    hotTakeVerdict: 'lost',
    hotTakeReasoning:
      'The moral framework was the function. Without it, you have a costume. That isn’t the same character; it’s a Halloween of it.',
    sourceNotes: {
      preserved: [
        'Psychopomp function — guide to the afterlife (broadly retained across modern depictions)',
        'Visual association with death and the grave',
      ],
      dropped: [
        'Weighing of the Heart against the feather of Ma\'at (Book of the Dead, Spell 125)',
        'Cultural specificity: jackal-headed iconography; patron of embalmers',
        'The moral framework of ma\'at — truth, balance, accountability to a specific standard',
        'The destination after judgment: the Fields of Reeds, or Ammit',
      ],
      added: [
        'Generic skull-and-robe iconography (medieval European in origin, not Egyptian)',
        'Ambiguity over whether judgment occurs at all',
      ],
      sources: 'Egyptian Book of the Dead · Pyramid Texts · Coffin Texts',
    },
  },
  {
    id: 'ares',
    ancient: {
      name: 'Ares',
      pantheon: 'Greek',
      domain: 'War, Violence, Courage',
      nature:
        'Not popular among the Olympians — even they found him excessive. But he represented something real: that war exists, that violence is a force, that courage and brutality are the same impulse.',
      humanDimension:
        "He was honest about what he was. He didn't pretend war was noble. That discomfort was the point.",
    },
    modern: {
      name: 'Ares (DC / Wonder Woman)',
      franchise: 'DC Comics / Film',
      whatBecame:
        "Villain with a plan. Manipulates humanity into war for personal power. Ancient Ares didn't need to manipulate anyone — war is human nature. Modern Ares makes war an external force, something done to us.",
    },
    shift:
      'From uncomfortable mirror to external threat. We stopped owning war and started blaming a god for it.',
    hotTakeVerdict: 'lost',
    hotTakeReasoning:
      'Externalizing war into a villain is the opposite of the original meaning. The mirror was the point; the alibi is a downgrade.',
    sourceNotes: {
      preserved: [
        'War-god domain',
        'Can be wounded or defeated by mortals (Iliad V: Diomedes wounds Ares with Athena\'s help)',
        'Unpopularity among the other Olympians (Iliad V 889–893: Zeus calls him "the most hateful")',
      ],
      dropped: [
        'The affair with Aphrodite (Odyssey VIII)',
        'His children with Aphrodite — Phobos (Fear), Deimos (Terror), Harmonia',
        'The honest portrayal of war as a thing humans do, embodied by him — not orchestrated from outside',
        'His domain over courage as well as brutality',
      ],
      added: [
        'External-manipulator framing — Ares as the cause of war',
        'Villain-with-a-plan structure (the source has no plans; he is the violence itself)',
      ],
      sources: 'Homer, Iliad (esp. Book V) · Hesiod, Theogony · Apollodorus, Bibliotheca',
    },
  },
];

export default function ContrastPage() {
  return (
    <div className="min-h-screen bg-void-gradient">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12">
        <div className="mb-10">
          <Link
            href="/"
            className="text-xs font-mono text-parchment-muted hover:text-parchment transition-colors tracking-widest uppercase"
          >
            ← The Apocrypha
          </Link>
        </div>

        <header className="mb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-parchment-muted font-mono mb-3">
            Then & Now
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-parchment-light leading-tight">
            What did we keep, and what did we discard?
          </h1>
        </header>

        <ContrastDeck pairs={PAIRS} />
      </div>
    </div>
  );
}
