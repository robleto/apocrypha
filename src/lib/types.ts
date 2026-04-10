export type AlignmentNorm = 'Good' | 'Evil' | 'Neutral' | 'Ambiguous' | 'Unknown';
export type StatusNorm = 'Active' | 'Dormant' | 'Dead' | 'Imprisoned' | 'Departed' | 'Unknown';

export interface Deity {
  name: string;
  aliases: string;
  franchise: string;
  subFranchise: string;
  mediumOrigin: string;
  creator: string;
  yearIntroduced: string;
  firstAppearance: string;
  domain: string;
  pantheonName: string;
  tier: string;
  physicalForm: string;
  scale: string;
  alignment: string;
  alignmentNorm: AlignmentNorm;
  status: string;
  statusNorm: StatusNorm;
  genre: string;
  primaryGenre: string;
  religionName: string;
  worshippers: string;
  description: string;
  notes: string;
  tags: string[];
  confidence: string;
  slug: string;
}

export interface FilterState {
  search: string;
  alignment: string;
  tierGroup: string;
  franchise: string;
  genre: string;
  status: string;
  sortBy: 'name' | 'year' | 'franchise' | 'tier';
}

export const TIER_GROUPS: Record<string, string[]> = {
  Supreme: ['Supreme God', 'Elder God', 'Great Old One', 'Outer God'],
  Cosmic: ['Cosmic Entity', 'Primordial'],
  God: ['God', 'Goddess', 'God (Paired)'],
  Lesser: ['Demigod', 'Minor God', 'Ascended Mortal', 'Spirit'],
  Other: ['Demon God', 'Fallen God', 'False God', 'Self-Proclaimed God', 'Shard', 'Pantheon (Group Entry)'],
};
