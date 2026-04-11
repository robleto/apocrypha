export interface PantheonSeat {
  id: string;
  role: string;        // "God of War"
  classic: string;     // "Ares / Mars"
  desc: string;        // one-line flavor
  domains: string[];   // keywords matched against deity.domain (lowercase)
  accent: string;      // thematic color
}

export const PANTHEON_SEATS: PantheonSeat[] = [
  {
    id: 'ruler',
    role: 'Ruler of the Gods',
    classic: 'Zeus / Jupiter',
    desc: 'Sky, thunder, divine authority',
    domains: ['rule', 'sky', 'thunder', 'authority', 'king', 'order', 'leadership', 'storm', 'lightning', 'supreme'],
    accent: '#D4AF37',
  },
  {
    id: 'war',
    role: 'God of War',
    classic: 'Ares / Mars',
    desc: 'Conflict, battle, martial force',
    domains: ['war', 'battle', 'conflict', 'violence', 'bloodshed', 'combat', 'rage', 'destruction', 'martial'],
    accent: '#C0392B',
  },
  {
    id: 'death',
    role: 'God of Death',
    classic: 'Hades / Pluto',
    desc: 'Death, the underworld, what comes after',
    domains: ['death', 'underworld', 'dead', 'dying', 'afterlife', 'souls', 'necromancy', 'undead', 'end'],
    accent: '#6B5B7B',
  },
  {
    id: 'wisdom',
    role: 'God of Wisdom',
    classic: 'Athena / Minerva',
    desc: 'Knowledge, strategy, craft, civilization',
    domains: ['wisdom', 'knowledge', 'strategy', 'craft', 'intelligence', 'learning', 'arts', 'skill', 'magic'],
    accent: '#3B82C4',
  },
  {
    id: 'love',
    role: 'God of Love',
    classic: 'Aphrodite / Venus',
    desc: 'Love, beauty, desire, connection',
    domains: ['love', 'beauty', 'desire', 'passion', 'fertility', 'attraction', 'romance', 'devotion'],
    accent: '#E07B9A',
  },
  {
    id: 'sea',
    role: 'God of the Sea',
    classic: 'Poseidon / Neptune',
    desc: 'Oceans, storms, the deep unknown',
    domains: ['sea', 'ocean', 'water', 'storms', 'floods', 'depths', 'waves', 'void', 'abyss', 'chaos'],
    accent: '#1A6FA3',
  },
  {
    id: 'sun',
    role: 'God of Light',
    classic: 'Apollo',
    desc: 'Light, prophecy, music, truth',
    domains: ['sun', 'light', 'prophecy', 'music', 'truth', 'healing', 'poetry', 'fire', 'creation'],
    accent: '#F0A500',
  },
  {
    id: 'hunt',
    role: 'God of the Hunt',
    classic: 'Artemis / Diana',
    desc: 'Wilderness, the moon, the chase',
    domains: ['hunt', 'moon', 'wilderness', 'animals', 'nature', 'forest', 'night', 'wild', 'protection'],
    accent: '#A8B8C8',
  },
  {
    id: 'forge',
    role: 'God of the Forge',
    classic: 'Hephaestus / Vulcan',
    desc: 'Fire, craft, technology, creation',
    domains: ['fire', 'forge', 'craft', 'technology', 'smithing', 'volcano', 'machine', 'invention', 'creation'],
    accent: '#FF6B35',
  },
  {
    id: 'trickster',
    role: 'The Trickster',
    classic: 'Hermes / Mercury',
    desc: 'Deception, speed, thresholds, wit',
    domains: ['trickery', 'deception', 'messenger', 'travel', 'speed', 'thief', 'mischief', 'stories', 'cunning', 'fate'],
    accent: '#3DCB8E',
  },
  {
    id: 'harvest',
    role: 'God of the Earth',
    classic: 'Demeter / Ceres',
    desc: 'Growth, cycles, what sustains life',
    domains: ['harvest', 'earth', 'nature', 'fertility', 'seasons', 'growth', 'life', 'time', 'cycle'],
    accent: '#8B6914',
  },
  {
    id: 'chaos',
    role: 'God of Chaos',
    classic: 'Dionysus / Bacchus',
    desc: 'Madness, revelation, the edge of reason',
    domains: ['chaos', 'madness', 'wine', 'revelry', 'intoxication', 'ecstasy', 'transformation', 'dreams', 'nightmare', 'excess'],
    accent: '#9333EA',
  },
];

export function getSeatById(id: string): PantheonSeat | undefined {
  return PANTHEON_SEATS.find(s => s.id === id);
}

/** Score how well a deity's domain matches a seat (0 = no match, higher = better) */
export function domainMatchScore(domain: string, seat: PantheonSeat): number {
  const d = domain.toLowerCase();
  return seat.domains.reduce((score, kw) => score + (d.includes(kw) ? 1 : 0), 0);
}
