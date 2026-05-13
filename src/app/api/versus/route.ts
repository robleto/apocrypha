import { NextResponse } from 'next/server';
import { getDeities } from '@/lib/parseDeities';
import { judgeMatchup, MissingApiKeyError } from '@/lib/versus';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { slugA, slugB, seed } = (body ?? {}) as {
    slugA?: string;
    slugB?: string;
    seed?: number;
  };

  if (!slugA || !slugB || typeof slugA !== 'string' || typeof slugB !== 'string') {
    return NextResponse.json(
      { error: 'slugA and slugB are required strings' },
      { status: 400 }
    );
  }
  if (slugA === slugB) {
    return NextResponse.json(
      { error: 'A deity cannot fight itself. Pick two different deities.' },
      { status: 400 }
    );
  }

  const seedNum =
    typeof seed === 'number' && Number.isInteger(seed) && seed > 0 ? seed : 1;

  const deities = getDeities();
  const a = deities.find(d => d.slug === slugA);
  const b = deities.find(d => d.slug === slugB);
  if (!a) {
    return NextResponse.json({ error: `Unknown deity: ${slugA}` }, { status: 404 });
  }
  if (!b) {
    return NextResponse.json({ error: `Unknown deity: ${slugB}` }, { status: 404 });
  }

  try {
    const verdict = await judgeMatchup(a, b, seedNum);
    return NextResponse.json({ verdict, seed: seedNum });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: err.message, code: 'MISSING_API_KEY' },
        { status: 503 }
      );
    }
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[/api/versus] error:', message);
    return NextResponse.json(
      { error: 'The oracle is silent. Try again in a moment.', detail: message },
      { status: 500 }
    );
  }
}
