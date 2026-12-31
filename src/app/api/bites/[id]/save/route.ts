import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { toggleSaved } from '@/lib/db';

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    const saved = await toggleSaved(params.id, userId ?? '');
    return NextResponse.json({ id: params.id, saved });
  } catch (err) {
    console.error('[/api/bites/[id]/save]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
