import type { Deity } from './types';
import type { PantheonSeat } from './pantheonSeats';

export interface SeatReading {
  seatId: string;
  role: string;
  deity: Deity;
  line: string; // one punchy interpretive sentence
}

export interface PantheonSlotReading {
  title: string;
  seatReadings: SeatReading[];
  overallVerdict: string;
  closingLine: string;
  filledCount: number;
  totalCount: number;
}

// ─── Per-seat interpretive templates ──────────────────────────────────────────

function rulerLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your ruler is dead. You have no one in charge — and that may be the point.`;
  if (d.alignmentNorm === 'Evil') return `${d.name} rules. You've decided authority doesn't need to be good.`;
  if (d.scale === 'Beyond Comprehension') return `${d.name}: a ruler so vast they don't notice you. Classic.`;
  if (d.tier === 'Ascended Mortal') return `${d.name} wasn't born to this. They took it — your ruler is self-made.`;
  return `${d.name} sets the tone. Everything else in your pantheon follows from this choice.`;
}

function warLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your god of war is dead. Maybe war no longer serves you.`;
  if (d.alignmentNorm === 'Good') return `${d.name}: a god of war who fights for something. Rare.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: war for war's sake. Blood for the blood god.`;
  if (d.tier === 'Ascended Mortal') return `${d.name} earned this role the hard way. Your war is personal, not cosmic.`;
  if (d.scale === 'Cosmic' || d.scale === 'Beyond Comprehension') return `${d.name}: your war is cosmic — total, indifferent, inevitable.`;
  return `${d.name} holds the field. Your pantheon has teeth.`;
}

function deathLine(d: Deity): string {
  if (d.alignmentNorm === 'Good') return `${d.name}: your death is gentle. A kind door, not a wall.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: death in your pantheon is something to be feared.`;
  if (d.statusNorm === 'Imprisoned') return `${d.name} is imprisoned. Your death is real but bound — something holds it back.`;
  if (d.tier === 'Cosmic Entity' || d.scale === 'Beyond Comprehension') return `${d.name}: death without face, without mercy, without meaning.`;
  if (d.tier === 'Ascended Mortal') return `${d.name} crossed over and came back. Your death isn't final.`;
  return `${d.name} waits. Your pantheon takes death seriously.`;
}

function wisdomLine(d: Deity): string {
  if (d.alignmentNorm === 'Evil') return `${d.name}: your wisdom serves power. Knowledge without conscience.`;
  if (d.statusNorm === 'Dead') return `${d.name} is gone. Wisdom in your world has been lost — or destroyed.`;
  if (d.scale === 'Beyond Comprehension') return `${d.name}: wisdom so vast it cannot be communicated down. You value the unknowable.`;
  if (d.tier === 'Ascended Mortal') return `${d.name} learned this. Your wisdom is earned, not innate.`;
  return `${d.name} guides the council. Your pantheon thinks before it acts.`;
}

function loveLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your god of love is dead. This pantheon has moved on.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: your love is dangerous. Desire as weapon, not gift.`;
  if (d.alignmentNorm === 'Ambiguous') return `${d.name}: your love doesn't take sides. It simply happens.`;
  if (d.scale === 'Cosmic' || d.scale === 'Beyond Comprehension') return `${d.name}: love at cosmic scale — indifferent to individual stories.`;
  return `${d.name} sits in this seat. Your pantheon has room for tenderness.`;
}

function seaLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your sea god is dead. Whatever void they held is now unguarded.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: the deep in your pantheon is hostile.`;
  if (d.scale === 'Cosmic' || d.scale === 'Beyond Comprehension') return `${d.name}: your unknown is truly unknowable. Vast and indifferent.`;
  return `${d.name} holds the depths. Your pantheon acknowledges what it cannot control.`;
}

function sunLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your light-bringer is dead. The sky is empty of comfort.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: your light burns rather than illuminates.`;
  if (d.tier === 'Ascended Mortal') return `${d.name} carries light they found, not light they were born with. It means more.`;
  return `${d.name} lights the way. Your pantheon has a north star.`;
}

function huntLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your wilderness god is gone. The world has been tamed whether you like it or not.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: the wild in your pantheon is not safe. Don't go into the forest.`;
  if (d.scale === 'Cosmic') return `${d.name}: your nature is cosmological — not trees and prey, but the laws of being.`;
  return `${d.name} runs the margins. Your pantheon keeps something untameable.`;
}

function forgeLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your maker is dead. Your pantheon has inherited a universe but lost the manual.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: the tools your pantheon makes are not for your comfort.`;
  if (d.scale === 'Beyond Comprehension') return `${d.name}: your creation force is cosmic — the universe itself as workshop.`;
  return `${d.name} builds. Your pantheon believes things can be made better.`;
}

function tricksterLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your trickster is dead. Nothing in this pantheon will surprise you. That's worse than you think.`;
  if (d.alignmentNorm === 'Good') return `${d.name}: your chaos works for you. The mischief has a moral.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: this trickster isn't playing a game you'll win.`;
  return `${d.name} keeps everyone honest. Your pantheon doesn't take itself too seriously.`;
}

function harvestLine(d: Deity): string {
  if (d.statusNorm === 'Dead') return `Your earth god is dead. The ground remembers but nothing grows.`;
  if (d.alignmentNorm === 'Evil') return `${d.name}: the cycles in your pantheon don't care about you.`;
  if (d.scale === 'Beyond Comprehension') return `${d.name}: time and growth at a scale that makes individual lives invisible.`;
  return `${d.name} turns the wheel. Your pantheon acknowledges that things end so things can begin.`;
}

function chaosLine(d: Deity): string {
  if (d.statusNorm === 'Imprisoned') return `${d.name} is imprisoned. Your chaos is locked away — maybe deliberately.`;
  if (d.alignmentNorm === 'Good') return `${d.name}: even your chaos wants something for you. Dangerous optimism.`;
  if (d.scale === 'Beyond Comprehension') return `${d.name}: your madness is cosmological. There is no outside of it.`;
  if (d.tier === 'Ascended Mortal') return `${d.name} discovered chaos from the inside out. Your madness is earned, not bestowed.`;
  return `${d.name} holds the edge. Your pantheon knows nothing stays stable forever.`;
}

const SEAT_LINE_FNS: Record<string, (d: Deity) => string> = {
  ruler: rulerLine,
  war: warLine,
  death: deathLine,
  wisdom: wisdomLine,
  love: loveLine,
  sea: seaLine,
  sun: sunLine,
  hunt: huntLine,
  forge: forgeLine,
  trickster: tricksterLine,
  harvest: harvestLine,
  chaos: chaosLine,
};

// ─── Overall verdict ───────────────────────────────────────────────────────────

function buildOverallVerdict(readings: SeatReading[]): string {
  const deities = readings.map(r => r.deity);
  const deadCount = deities.filter(d => d.statusNorm === 'Dead').length;
  const evilCount = deities.filter(d => d.alignmentNorm === 'Evil').length;
  const cosmicCount = deities.filter(d => ['Cosmic', 'Beyond Comprehension'].includes(d.scale)).length;
  const mortalCount = deities.filter(d => ['Ascended Mortal', 'Demigod'].includes(d.tier)).length;
  const goodCount = deities.filter(d => d.alignmentNorm === 'Good').length;

  if (deadCount >= 4) {
    return `${deadCount} of your gods are dead. This isn't a pantheon — it's a memorial. You believe in things that have already ended.`;
  }
  if (evilCount >= 4) {
    return `${evilCount} evil gods. You're not looking for comfort from the divine — you're acknowledging what power actually looks like.`;
  }
  if (cosmicCount >= 4) {
    return `${cosmicCount} cosmic entities. Your gods don't know you exist. That's not nihilism — it's the modern condition. You chose accuracy over comfort.`;
  }
  if (mortalCount >= 3) {
    return `${mortalCount} ascended mortals and demigods. You don't want gods born to it — you want gods who earned it.`;
  }
  if (goodCount >= 5) {
    return `${goodCount} good-aligned gods. You still believe the divine can be on your side. That's not naive — it's a choice.`;
  }
  return `Your pantheon is mixed — intimate and cosmic, living and dead. That's an honest theology. You're not pretending the divine is simple.`;
}

const CLOSING_LINES = [
  'Every pantheon is a mirror. This one is yours.',
  'The question was never which gods are real. It was which ones know you exist.',
  'Ancient people populated the sky with whatever they feared most. So did you.',
  'You built this. Now live in it.',
  'These gods won\'t save you. But they\'ll make for better company than nothing.',
  'The Apocrypha doesn\'t judge your theology. It just names it.',
];

// ─── Main export ───────────────────────────────────────────────────────────────

export function generateSlotReading(
  assignments: Record<string, string | null>,
  seats: PantheonSeat[],
  deities: Deity[]
): PantheonSlotReading {
  const deityMap = new Map(deities.map(d => [d.slug, d]));
  const seatReadings: SeatReading[] = [];

  for (const seat of seats) {
    const slug = assignments[seat.id];
    if (!slug) continue;
    const deity = deityMap.get(slug);
    if (!deity) continue;

    const lineFn = SEAT_LINE_FNS[seat.id];
    seatReadings.push({
      seatId: seat.id,
      role: seat.role,
      deity,
      line: lineFn ? lineFn(deity) : `${deity.name} holds this seat.`,
    });
  }

  const filledCount = seatReadings.length;
  const totalCount = seats.length;

  const title = filledCount === 0
    ? 'An Empty Council'
    : filledCount < 4
      ? 'A Sparse Pantheon'
      : filledCount < 8
        ? 'A Working Pantheon'
        : filledCount < 12
          ? 'A Near-Complete Council'
          : 'A Full Pantheon';

  const overallVerdict = filledCount >= 3
    ? buildOverallVerdict(seatReadings)
    : 'Fill more seats to receive a full reading.';

  // Deterministic closing line based on slugs
  const hash = seatReadings.reduce((acc, r) => acc + r.deity.slug.charCodeAt(0), 0);
  const closingLine = CLOSING_LINES[hash % CLOSING_LINES.length];

  return { title, seatReadings, overallVerdict, closingLine, filledCount, totalCount };
}
