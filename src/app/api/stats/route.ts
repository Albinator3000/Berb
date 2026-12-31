import { NextResponse } from 'next/server';
import { getAllKnowledgeLevels, getBiteStats, getAssessmentCount } from '@/lib/db';

export async function GET() {
  try {
    const { total, saved } = getBiteStats();
    const quizzes = getAssessmentCount();
    const knowledgeLevels = getAllKnowledgeLevels();
    return NextResponse.json({ total, saved, quizzes, knowledgeLevels });
  } catch {
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
