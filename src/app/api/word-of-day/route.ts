import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getWordOfDay, insertWordOfDay } from '@/lib/db';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

const PROMPT = `Generate a word of the day for a sharp, intellectually curious learner. Pick a word that is:
- Genuinely useful in conversation or writing
- Not too obscure, not too common — the kind of word that makes people think "I've seen this but never used it"
- Interesting etymologically or semantically

Return ONLY valid JSON (no markdown fences):
{
  "word": string,
  "part_of_speech": string (e.g. "noun", "verb", "adjective"),
  "phonetic": string (e.g. "/prɒksɪmɪti/"),
  "definition": string (clear, one sentence),
  "etymology": string (brief origin — 1 sentence, what language/root it comes from),
  "example": string (one natural example sentence using the word in context)
}`;

export async function GET(request: Request) {
  try {
    // Use client-supplied local date so word flips at local midnight, not UTC
    const url = new URL(request.url);
    const clientDate = url.searchParams.get('date');
    const existing = await getWordOfDay(clientDate ?? undefined);
    if (existing) return NextResponse.json(existing);

    const result = await model.generateContent(PROMPT);
    let raw = result.response.text().trim();
    if (raw.startsWith('```')) {
      raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    }

    const data = JSON.parse(raw) as {
      word: string;
      part_of_speech: string;
      phonetic?: string;
      definition: string;
      etymology?: string;
      example: string;
    };

    const today = clientDate ?? new Date().toISOString().slice(0, 10);
    const word = await insertWordOfDay({
      date: today,
      word: data.word,
      partOfSpeech: data.part_of_speech,
      phonetic: data.phonetic ?? null,
      definition: data.definition,
      etymology: data.etymology ?? null,
      example: data.example,
    });

    return NextResponse.json(word);
  } catch (err) {
    console.error('[/api/word-of-day]', err);
    return NextResponse.json({ error: 'Failed to generate word' }, { status: 500 });
  }
}
