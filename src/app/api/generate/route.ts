import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { insertBite } from '@/lib/db';
import { CATEGORIES } from '@/lib/categories';

const client = new Anthropic();

const SYSTEM_PROMPT = `You generate short knowledge bites for a personalized learning app called Berd. The user is a semi-pro soccer player, DJ/music producer, poker player, music enthusiast, and lifelong learner obsessed with optimizing their life with new tools and tech. Keep bites concise, actionable, and surprising. Return only valid JSON with no markdown code fences.`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let { category } = body as { category?: string };

    if (!category || !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    }

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Generate a knowledge bite for category: ${category}. Return JSON: {"title": string, "body": string (2-3 sentences max, surprising and specific), "category": string (use exactly: ${category}), "actionable": string (one concrete thing to try today, specific and doable in under 10 minutes)}`,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response type' }, { status: 500 });
    }

    let raw = content.text.trim();
    // Strip markdown code fences if Claude wrapped the JSON
    if (raw.startsWith('```')) {
      raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    }

    const bite = JSON.parse(raw) as {
      title: string;
      body: string;
      category: string;
      actionable: string;
    };

    if (!bite.title || !bite.body || !bite.actionable) {
      return NextResponse.json({ error: 'Invalid bite structure' }, { status: 500 });
    }

    bite.category = category;

    const stored = insertBite({
      category: bite.category,
      title: bite.title,
      body: bite.body,
      actionable: bite.actionable,
    });

    return NextResponse.json(stored);
  } catch (err) {
    console.error('[/api/generate]', err);
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
