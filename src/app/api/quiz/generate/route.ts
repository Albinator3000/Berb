import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getBitesByCategory, getKnowledgeLevel } from '@/lib/db';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    const uid = userId ?? '';
    const { category } = await request.json() as { category: string };
    const level = await getKnowledgeLevel(category, uid);

    // Pull recent bites from this category as the source material
    const recentBites = await getBitesByCategory(category, uid, 5);
    if (recentBites.length === 0) {
      return NextResponse.json({ error: 'No bites to quiz on yet' }, { status: 400 });
    }

    const bitesSummary = recentBites
      .map((b, i) => `${i + 1}. "${b.title}": ${b.body}`)
      .join('\n\n');

    const depthHint = level >= 67
      ? 'Ask nuanced, detail-level questions that require deep understanding.'
      : level >= 34
      ? 'Ask questions that test understanding of key concepts, not just recall.'
      : 'Ask straightforward recall and comprehension questions.';

    const prompt = `You are generating a 3-question quiz based on these knowledge bites the user recently read:

${bitesSummary}

${depthHint}

Write 3 multiple choice questions that test whether the user actually understood these ideas — not trivial recall, but real comprehension. Each question has 4 options (A, B, C, D) with exactly one correct answer. Vary the difficulty slightly across the 3 questions.

Return ONLY valid JSON (no markdown fences):
{
  "questions": [
    {
      "question": string,
      "options": [string, string, string, string],
      "correct": number (0-indexed: 0=A, 1=B, 2=C, 3=D)
    }
  ]
}`;

    const result = await model.generateContent(prompt);
    let raw = result.response.text().trim();
    if (raw.startsWith('```')) {
      raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    }

    const data = JSON.parse(raw) as { questions: QuizQuestion[] };
    return NextResponse.json({ category, level, questions: data.questions.slice(0, 3) });
  } catch (err) {
    console.error('[/api/quiz/generate]', err);
    return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 });
  }
}
