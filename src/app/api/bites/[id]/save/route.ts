import { NextResponse } from 'next/server';
import { toggleSaved } from '@/lib/db';

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const saved = await toggleSaved(params.id);
    return NextResponse.json({ id: params.id, saved });
  } catch (err) {
    console.error('[/api/bites/[id]/save]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
