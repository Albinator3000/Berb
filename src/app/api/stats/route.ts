import { NextResponse } from 'next/server';
import { getAllKnowledgeLevels, getBiteStats, getAssessmentCount, getBitesByMonth, getAssessmentStats } from '@/lib/db';

export async function GET() {
  try {
    const [{ total, saved }, quizzes, knowledgeLevels, monthly, assessmentStats] = await Promise.all([
      getBiteStats(),
      getAssessmentCount(),
      getAllKnowledgeLevels(),
      getBitesByMonth(),
      getAssessmentStats(),
    ]);
    return NextResponse.json({ total, saved, quizzes, knowledgeLevels, monthly, assessmentStats });
  } catch {
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
