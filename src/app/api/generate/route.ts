import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { insertBite, getRecentDepthForCategory } from '@/lib/db';
import { CATEGORIES } from '@/lib/categories';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const PERSONA = `You are generating daily knowledge bites for Albert — a lifelong learner, semi-pro soccer player, DJ/music producer, and poker player. He reads widely, moves fast, and hates surface-level takes. He wants to feel genuinely smarter after each bite. Be specific, surprising, and never generic.`;

const DEPTH_GUIDE: Record<1 | 2 | 3, string> = {
  1: 'Depth 1: A surprising entry-point insight that reframes how someone thinks about this. No prior knowledge assumed but never condescending.',
  2: 'Depth 2: One layer deeper — a nuance, mechanism, or counterintuitive finding someone already familiar with the basics would not expect.',
  3: 'Depth 3: Expert-level — a specific detail, edge case, or synthesis across domains. Assume Albert knows the fundamentals cold.',
};

// Subjects to cycle through for book discovery
const BOOK_SUBJECTS = [
  'self-help',
  'psychology',
  'business',
  'philosophy',
  'science',
  'economics',
  'history',
  'biography',
  'productivity',
  'decision-making',
];

async function fetchRandomBook(): Promise<{ title: string; author: string; description: string } | null> {
  const subject = BOOK_SUBJECTS[Math.floor(Math.random() * BOOK_SUBJECTS.length)];
  const startIndex = Math.floor(Math.random() * 40); // vary results
  const url = `https://www.googleapis.com/books/v1/volumes?q=subject:${subject}&printType=books&langRestrict=en&maxResults=20&startIndex=${startIndex}&key=${process.env.GOOGLE_API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json() as {
    items?: { volumeInfo: { title?: string; authors?: string[]; description?: string } }[]
  };

  const withDesc = (data.items ?? []).filter(
    (item) => item.volumeInfo.description && item.volumeInfo.description.length > 100
  );
  if (withDesc.length === 0) return null;

  const pick = withDesc[Math.floor(Math.random() * withDesc.length)];
  return {
    title: pick.volumeInfo.title ?? 'Unknown',
    author: (pick.volumeInfo.authors ?? ['Unknown Author'])[0],
    description: pick.volumeInfo.description!.slice(0, 800),
  };
}

function buildPrompt(category: string, depth: 1 | 2 | 3, bookContext?: { title: string; author: string; description: string }): string {
  const depthGuide = DEPTH_GUIDE[depth];

  if (category === 'books' && bookContext) {
    return `You have this book:
Title: "${bookContext.title}" by ${bookContext.author}
Description: ${bookContext.description}

${depthGuide}

Pick the single most surprising, non-obvious insight a reader would get from this book. Make it feel essential — something Albert would want to tell someone at dinner tonight.

Return ONLY valid JSON (no markdown fences):
{
  "title": string (punchy, specific — not "5 Lessons From..."),
  "body": string (2-3 sentences max — surprising, concrete, memorable),
  "category": "books",
  "actionable": string (one specific thing to do or try in under 10 minutes),
  "source": "${bookContext.title} by ${bookContext.author}",
  "depth": ${depth}
}`;
  }

  const categoryPrompts: Record<string, string> = {
    world: 'Generate a sharp insight about a real, significant world event, geopolitical shift, or societal trend. Name countries, figures, and dates. Tell Albert what it actually means — not just what happened.',
    'art-culture': 'Generate a surprising insight about art, film, design, music history, architecture, or cultural movements. It could be a little-known fact, a technique, a creator\'s process, or a cultural moment that changed everything.',
    technology: 'Generate a sharp insight about AI, emerging technology, a startup, software, or a digital trend. Name specific companies, tools, or models. Connect it to something Albert could actually use or think about differently.',
  };

  const catPrompt = categoryPrompts[category] ?? categoryPrompts.technology;

  return `${catPrompt}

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
    const body = await request.json();
    let { category } = body as { category?: string };

    if (!category || !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    }

    const depth = getRecentDepthForCategory(category) as 1 | 2 | 3;

    // For books category, fetch a real book first
    let bookContext: { title: string; author: string; description: string } | undefined;
    if (category === 'books') {
      bookContext = (await fetchRandomBook()) ?? undefined;
    }

    const prompt = buildPrompt(category, depth, bookContext);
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

    const stored = insertBite({
      category: bite.category,
      title: bite.title,
      body: bite.body,
      actionable: bite.actionable,
      source: bite.source ?? null,
      depth: biteDepth,
    });

    return NextResponse.json(stored);
  } catch (err) {
    console.error('[/api/generate]', err);
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
