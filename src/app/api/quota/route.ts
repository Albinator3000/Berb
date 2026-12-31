import { NextResponse } from 'next/server';

const MODEL = 'gemini-3.5-flash-lite';

export async function GET() {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'No GOOGLE_API_KEY configured' }, { status: 500 });
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:countTokens?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'hi' }] }] }),
      cache: 'no-store',
    });

    // Capture every header — let the client pick what's useful
    const rawHeaders: Record<string, string> = {};
    res.headers.forEach((value, key) => { rawHeaders[key] = value; });

    // Extract known quota / rate-limit header patterns
    const pick = (keys: string[]) => {
      for (const k of keys) {
        const v = rawHeaders[k.toLowerCase()];
        if (v !== undefined) return v;
      }
      return null;
    };

    const quota = {
      ok: res.ok,
      status: res.status,
      model: MODEL,
      // requests per minute
      rpmLimit:     pick(['x-ratelimit-limit-requests', 'x-ratelimit-limit', 'ratelimit-limit']),
      rpmRemaining: pick(['x-ratelimit-remaining-requests', 'x-ratelimit-remaining', 'ratelimit-remaining']),
      rpmReset:     pick(['x-ratelimit-reset-requests', 'x-ratelimit-reset', 'ratelimit-reset']),
      // tokens per minute
      tpmLimit:     pick(['x-ratelimit-limit-tokens']),
      tpmRemaining: pick(['x-ratelimit-remaining-tokens']),
      tpmReset:     pick(['x-ratelimit-reset-tokens']),
      // any other quota signal Google might send
      quotaRemaining: pick(['x-quota-remaining', 'x-goog-quota-remaining']),
      checkedAt: Date.now(),
    };

    return NextResponse.json(quota);
  } catch (err) {
    return NextResponse.json({ error: String(err), model: MODEL, ok: false }, { status: 500 });
  }
}
