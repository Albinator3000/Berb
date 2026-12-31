import { NextResponse } from 'next/server';
import { getSavedBites } from '@/lib/db';

export async function GET() {
  try {
    const bites = await getSavedBites();
    return NextResponse.json(bites);
  } catch (err) {
    console.error('[/api/bites/saved]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
