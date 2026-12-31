import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSavedBites } from '@/lib/db';

export async function GET() {
  try {
    const { userId } = await auth();
    const bites = await getSavedBites(userId ?? '');
    return NextResponse.json(bites);
  } catch (err) {
    console.error('[/api/bites/saved]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
