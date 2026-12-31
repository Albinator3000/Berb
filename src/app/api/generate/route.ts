import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { insertBite, getDepthForCategory } from '@/lib/db';
import { CATEGORIES } from '@/lib/categories';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

const PERSONA = `You are generating daily knowledge bites for Albert — a lifelong learner, semi-pro soccer player, DJ/music producer, and poker player. He reads widely, moves fast, and hates surface-level takes. He wants to feel genuinely smarter after each bite. Be specific, surprising, and never generic.`;

const DEPTH_GUIDE: Record<1 | 2 | 3, string> = {
  1: 'Depth 1: A surprising entry-point insight that reframes how someone thinks about this. No prior knowledge assumed but never condescending.',
  2: 'Depth 2: One layer deeper — a nuance, mechanism, or counterintuitive finding someone already familiar with the basics would not expect.',
  3: 'Depth 3: Expert-level — a specific detail, edge case, or synthesis across domains. Assume Albert knows the fundamentals cold.',
};

// Genre variety hint passed to Gemini so it rotates across non-fiction domains
const BOOK_GENRES = [
  'psychology and human behavior',
  'business strategy and entrepreneurship',
  'philosophy and ethics',
  'science and physics',
  'economics and decision-making',
  'history and politics',
  'biology and evolution',
  'productivity and systems thinking',
  'sociology and culture',
  'mathematics and logic',
];

function buildPrompt(category: string, depth: 1 | 2 | 3, focusTopic?: string): string {
  const depthGuide = DEPTH_GUIDE[depth];
  const focusPrefix = focusTopic
    ? `The user found the previous bite on "${focusTopic}" compelling and wants to go deeper. Explore this topic from a different angle, reveal a surprising adjacent fact, or go one level further — but stay squarely in this subject area.\n\n`
    : '';

  if (category === 'books') {
    const genre = BOOK_GENRES[Math.floor(Math.random() * BOOK_GENRES.length)];
    return `${focusPrefix}Pick a specific, real non-fiction book in the genre of "${genre}". Choose something important, surprising, or underrated — not just the most obvious bestseller. Then extract the single most surprising, non-obvious insight from it.

${depthGuide}

Make it feel essential — something Albert would want to tell someone at dinner tonight.

Return ONLY valid JSON (no markdown fences):
{
  "title": string (punchy, specific — not "5 Lessons From..."),
  "body": string (2-3 sentences max — surprising, concrete, memorable),
  "category": "books",
  "actionable": string (one specific thing to do or try in under 10 minutes),
  "source": string (exact format: "Book Title by Author Name"),
  "depth": ${depth}
}`;
  }

  const categoryPrompts: Record<string, string> = {
    world: 'Generate a sharp insight about a real, significant world event, geopolitical shift, or societal trend. Name countries, figures, and dates. Tell Albert what it actually means — not just what happened.',
    'art-culture': 'Generate a surprising insight about art, film, design, music history, architecture, or cultural movements. It could be a little-known fact, a technique, a creator\'s process, or a cultural moment that changed everything.',
    technology: 'Generate a sharp insight about AI, emerging technology, a startup, software, or a digital trend. Name specific companies, tools, or models. Connect it to something Albert could actually use or think about differently.',
  };

  const catPrompt = categoryPrompts[category] ?? categoryPrompts.technology;

  return `${focusPrefix}${catPrompt}

${depthGuide}

Return ONLY valid JSON (no markdown fences):
{
  "title": string (punchy, specific — not generic),
  "body": string (2-3 sentences max — surprising, concrete, memorable),
  "category": "${category}",
  "actionable": string (one specific thing Albert can do in under 10 minutes — make it real, not vague),
  "depth": ${depth}
}`;
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    const body = await request.json();
    let { category, focusTopic } = body as { category?: string; focusTopic?: string };

    if (!category || !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    }

    const depth = await getDepthForCategory(category, userId ?? '');
    const prompt = buildPrompt(category, depth, focusTopic);
    const result = await model.generateContent([PERSONA, prompt]);
    const rawText = result.response.text().trim();

    let raw = rawText;
    if (raw.startsWith('```')) {
      raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    }

    const bite = JSON.parse(raw) as {
      title: string;
      body: string;
      category: string;
      actionable: string;
      source?: string;
      depth?: number;
    };

    if (!bite.title || !bite.body || !bite.actionable) {
      return NextResponse.json({ error: 'Invalid bite structure' }, { status: 500 });
    }

    bite.category = category;
    const biteDepth = ([1, 2, 3].includes(bite.depth ?? 0) ? bite.depth : depth) as 1 | 2 | 3;

    const stored = await insertBite({
      category: bite.category,
      title: bite.title,
      body: bite.body,
      actionable: bite.actionable,
      source: bite.source ?? null,
      depth: biteDepth,
    }, userId ?? '');

    return NextResponse.json(stored);
  } catch (err) {
    console.error('[/api/generate]', err);
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
