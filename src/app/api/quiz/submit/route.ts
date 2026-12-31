import { NextResponse } from 'next/server';
import { insertAssessment, getKnowledgeLevel } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { category, score, total } = await request.json() as {
      category: string;
      score: number;
      total: number;
    };

    if (!category || score == null || total == null) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const assessment = await insertAssessment(category, score, total);
    const newLevel = await getKnowledgeLevel(category);
    return NextResponse.json({ ...assessment, newLevel });
  } catch (err) {
    console.error('[/api/quiz/submit]', err);
    return NextResponse.json({ error: 'Failed to submit quiz' }, { status: 500 });
  }
}
