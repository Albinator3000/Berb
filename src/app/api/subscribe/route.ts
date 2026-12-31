import { NextResponse } from 'next/server';
import { upsertPushSubscription, deletePushSubscription } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const sub = await request.json() as {
      endpoint: string;
      keys?: { p256dh: string; auth: string };
    };

    if (!sub.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
      return NextResponse.json({ error: 'Invalid subscription object' }, { status: 400 });
    }

    await upsertPushSubscription(sub.endpoint, sub.keys.p256dh, sub.keys.auth);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[/api/subscribe POST]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { endpoint } = await request.json() as { endpoint: string };
    if (!endpoint) {
      return NextResponse.json({ error: 'Missing endpoint' }, { status: 400 });
    }
    await deletePushSubscription(endpoint);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[/api/subscribe DELETE]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
