import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getAllKnowledgeLevels, getBiteStats, getAssessmentCount, getBitesByMonth, getAssessmentStats } from '@/lib/db';

export async function GET() {
  try {
    const { userId } = await auth();
    const uid = userId ?? '';
    const [{ total, saved }, quizzes, knowledgeLevels, monthly, assessmentStats] = await Promise.all([
      getBiteStats(uid),
      getAssessmentCount(uid),
      getAllKnowledgeLevels(uid),
      getBitesByMonth(uid),
      getAssessmentStats(uid),
    ]);
    return NextResponse.json({ total, saved, quizzes, knowledgeLevels, monthly, assessmentStats });
  } catch {
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
