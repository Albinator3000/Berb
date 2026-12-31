import { NextResponse } from 'next/server';
import { getAllPushSubscriptions, deletePushSubscription } from '@/lib/db';
import { sendPushNotification } from '@/lib/webpush';

export async function POST(request: Request) {
  try {
    const { title, body, url } = await request.json() as {
      title?: string;
      body?: string;
      url?: string;
    };

    const subscriptions = await getAllPushSubscriptions();
    if (subscriptions.length === 0) {
      return NextResponse.json({ sent: 0, message: 'No subscribers' });
    }

    let sent = 0;
    let failed = 0;

    await Promise.all(
      subscriptions.map(async (sub) => {
        try {
          await sendPushNotification(
            { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
            {
              title: title ?? '🐦 Birb',
              body: body ?? 'Your daily knowledge bite is ready!',
              url: url ?? '/',
              icon: '/icons/icon.svg',
            }
          );
          sent++;
        } catch (err: unknown) {
          failed++;
          // Remove invalid/expired subscriptions
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await deletePushSubscription(sub.endpoint);
          }
          console.error('[/api/notify] push failed:', statusCode, sub.endpoint);
        }
      })
    );

    return NextResponse.json({ sent, failed, total: subscriptions.length });
  } catch (err) {
    console.error('[/api/notify]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
