import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { Deity } from './types';

export const VerdictSchema = z.object({
  winner_slug: z
    .string()
    .describe('the exact slug of the winning deity (must match one of the two inputs)'),
  win_certainty: z
    .number()
    .int()
    .min(1)
    .max(5)
    .describe('1 = could go either way, 5 = no contest'),
  key_advantage: z
    .string()
    .max(80)
    .describe("short phrase, max 8 words, naming the winner's decisive edge"),
  decisive_moment: z
    .string()
    .describe('one specific sentence about what swings the fight'),
  x_factor: z
    .string()
    .describe('one wildcard element worth naming'),
  narrative: z
    .string()
    .describe(
      '3 short paragraphs (~120 words total), slightly mischievous editorial voice, no emoji, no hedging'
    ),
});

export type Verdict = z.infer<typeof VerdictSchema>;

const SYSTEM_PROMPT = `You are the judge of a fictional-deity matchup. You sit somewhere between sports commentator, mythologist, and editorial critic.

You will be given two deities from disparate fictional universes (literature, film, comics, games, mythology) and asked to determine who wins in a thought-experiment matchup.

Consider:
- Raw power (cosmic scale, established feats)
- Domain and nature (a god of doors vs a god of chaos has implications)
- Current status (dead, dormant, or imprisoned gods face problems)
- Narrative weight in their source material
- Tactical creativity — tricksters can beat cosmic entities with the right framing
- Category mismatch — a comedic deity facing a horror one is not symmetric

Voice guidelines:
- Specific, opinionated, slightly mischievous
- Avoid cliché ("the power of friendship", "ultimate showdown", "epic battle")
- No hedging ("could potentially", "might be argued") — pick a winner and defend it
- No emoji
- Treat both deities seriously, even when the matchup is absurd
- The narrative should feel authored, not generated

When the matchup is genuinely lopsided, say so directly. When it is interesting, find the interesting angle.`;

function formatDeityBlock(d: Deity, label: 'A' | 'B'): string {
  return [
    `DEITY ${label} (slug: "${d.slug}")`,
    `Name: ${d.name}${d.aliases ? ` (aliases: ${d.aliases})` : ''}`,
    `Franchise: ${d.franchise}${d.subFranchise ? ` / ${d.subFranchise}` : ''}`,
    `Creator: ${d.creator || '—'}`,
    `Medium of origin: ${d.mediumOrigin}`,
    `Year introduced: ${d.yearIntroduced}`,
    `Tier: ${d.tier}`,
    `Scale: ${d.scale}`,
    `Physical form: ${d.physicalForm || '—'}`,
    `Domain: ${d.domain}`,
    `Alignment: ${d.alignment}`,
    `Status: ${d.status}`,
    `Description: ${d.description || '—'}`,
    d.notes ? `Notes: ${d.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function buildUserMessage(a: Deity, b: Deity, seed: number): string {
  const retell =
    seed > 1
      ? '\n(This matchup has been judged before with seed 1. Take a different angle this time — find a fresh framing, perhaps an alternate tactical read or a different decisive moment.)\n'
      : '';
  return `${formatDeityBlock(a, 'A')}

${formatDeityBlock(b, 'B')}

SEED: ${seed}${retell}
Judge the matchup. Pick a winner. Return JSON only.`;
}

// ─── In-memory cache ───────────────────────────────────────────────────────────

const CACHE = new Map<string, Verdict>();
const CACHE_MAX = 200;

function cacheKey(slugA: string, slugB: string, seed: number): string {
  const [s1, s2] = [slugA, slugB].sort();
  return `${s1}|${s2}|${seed}`;
}

export function getCachedVerdict(
  slugA: string,
  slugB: string,
  seed: number
): Verdict | undefined {
  return CACHE.get(cacheKey(slugA, slugB, seed));
}

function setCachedVerdict(
  slugA: string,
  slugB: string,
  seed: number,
  verdict: Verdict
): void {
  if (CACHE.size >= CACHE_MAX) {
    const firstKey = CACHE.keys().next().value;
    if (firstKey) CACHE.delete(firstKey);
  }
  CACHE.set(cacheKey(slugA, slugB, seed), verdict);
}

// ─── Client ────────────────────────────────────────────────────────────────────

class MissingApiKeyError extends Error {
  constructor() {
    super(
      'ANTHROPIC_API_KEY is not set. Add it to .env.local to enable matchup generation.'
    );
    this.name = 'MissingApiKeyError';
  }
}

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new MissingApiKeyError();
  return new Anthropic({ apiKey });
}

export { MissingApiKeyError };

// ─── Public API ────────────────────────────────────────────────────────────────

export async function judgeMatchup(
  deityA: Deity,
  deityB: Deity,
  seed: number = 1
): Promise<Verdict> {
  const cached = getCachedVerdict(deityA.slug, deityB.slug, seed);
  if (cached) return cached;

  const client = getClient();

  const response = await client.messages.parse({
    model: 'claude-haiku-4-5',
    max_tokens: 1024,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: buildUserMessage(deityA, deityB, seed),
      },
    ],
    output_config: {
      format: zodOutputFormat(VerdictSchema),
    },
  });

  const verdict = response.parsed_output;
  if (!verdict) {
    throw new Error('Model returned no parsed output');
  }

  // Safety net: ensure winner_slug matches one of the two inputs.
  if (verdict.winner_slug !== deityA.slug && verdict.winner_slug !== deityB.slug) {
    const lower = verdict.winner_slug.toLowerCase();
    verdict.winner_slug = lower.includes(deityA.slug.toLowerCase().slice(0, 4))
      ? deityA.slug
      : deityB.slug;
  }

  setCachedVerdict(deityA.slug, deityB.slug, seed, verdict);
  return verdict;
}
