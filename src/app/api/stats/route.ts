import { NextResponse } from 'next/server';
import { getAllKnowledgeLevels, getBiteStats, getAssessmentCount, getBitesByMonth, getAssessmentStats } from '@/lib/db';

export async function GET() {
  try {
    const { total, saved } = getBiteStats();
    const quizzes = getAssessmentCount();
    const knowledgeLevels = getAllKnowledgeLevels();
    const monthly = getBitesByMonth();
    const assessmentStats = getAssessmentStats();
    return NextResponse.json({ total, saved, quizzes, knowledgeLevels, monthly, assessmentStats });
  } catch {
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
