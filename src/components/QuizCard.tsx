'use client';

import { useState } from 'react';
import { CATEGORY_META } from '@/lib/categories';

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
}

interface QuizCardProps {
  category: string;
  questions: QuizQuestion[];
  onComplete: (score: number, total: number) => void;
}

const LABELS = ['A', 'B', 'C', 'D'] as const;

export function QuizCard({ category, questions, onComplete }: QuizCardProps) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);

  const meta = CATEGORY_META[category as keyof typeof CATEGORY_META] ?? {
    label: category,
    color: '#78716c',
  };

  const q = questions[current];
  const totalCorrect = answers.filter(Boolean).length;

  const handleSelect = (idx: number) => {
    if (selected !== null) return; // already answered
    setSelected(idx);
  };

  const handleNext = () => {
    const correct = selected === q.correct;
    const newAnswers = [...answers, correct];
    setAnswers(newAnswers);
    setSelected(null);

    if (current + 1 >= questions.length) {
      setDone(true);
    } else {
      setCurrent((c) => c + 1);
    }
  };

  const handleDone = () => {
    onComplete(totalCorrect + (selected === q.correct ? 1 : 0), questions.length);
  };

  const optionColor = (idx: number): string => {
    if (selected === null) return 'var(--bg-card)';
    if (idx === q.correct) return '#16a34a18'; // green tint
    if (idx === selected && idx !== q.correct) return '#dc262618'; // red tint
    return 'var(--bg-card)';
  };

  const optionBorder = (idx: number): string => {
    if (selected === null) return 'var(--border-card)';
    if (idx === q.correct) return '#16a34a66';
    if (idx === selected && idx !== q.correct) return '#dc262666';
    return 'var(--border-card)';
  };

  if (done) {
    const finalScore = totalCorrect;
    const pct = Math.round((finalScore / questions.length) * 100);
    const msg =
      pct === 100 ? 'Perfect.' :
      pct >= 67 ? 'Solid.' :
      pct >= 34 ? 'Getting there.' :
      'Review these again.';

    return (
      <div
        className="rounded-2xl p-6 shadow-xl text-center"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
      >
        <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: meta.color }}>
          {meta.label} check
        </p>
        <div className="text-5xl font-bold mb-2" style={{ color: 'var(--text)' }}>
          {finalScore}/{questions.length}
        </div>
        <p className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>{msg}</p>
        <p className="text-xs mb-6" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
          {pct >= 67 ? 'Your level in this topic just went up.' : 'Keep reading to build depth.'}
        </p>
        {/* progress bar */}
        <div className="rounded-full h-1.5 mb-6" style={{ background: 'var(--bg-skel)' }}>
          <div
            className="h-1.5 rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: meta.color }}
          />
        </div>
        <button
          onClick={handleDone}
          className="text-xs font-semibold tracking-widest uppercase px-6 py-2.5 rounded-full transition-all active:scale-95"
          style={{ background: `${meta.color}22`, color: meta.color, border: `1px solid ${meta.color}44` }}
        >
          Continue
        </button>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl p-5 shadow-xl"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
    >
      {/* header */}
      <div className="flex items-center justify-between mb-4">
        <span
          className="text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full"
          style={{ background: `${meta.color}18`, color: meta.color, border: `1px solid ${meta.color}33` }}
        >
          {meta.label} check
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {current + 1} / {questions.length}
        </span>
      </div>

      {/* question */}
      <p className="text-base font-semibold leading-snug mb-5" style={{ color: 'var(--text)' }}>
        {q.question}
      </p>

      {/* options */}
      <div className="space-y-2.5 mb-5">
        {q.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(idx)}
            className="w-full text-left flex items-start gap-3 rounded-xl px-4 py-3 transition-all duration-200 active:scale-[0.98]"
            style={{
              background: optionColor(idx),
              border: `1px solid ${optionBorder(idx)}`,
            }}
          >
            <span
              className="text-xs font-bold shrink-0 mt-0.5"
              style={{ color: selected !== null && idx === q.correct ? '#16a34a' : 'var(--text-muted)' }}
            >
              {LABELS[idx]}
            </span>
            <span className="text-sm leading-snug" style={{ color: 'var(--text)' }}>
              {opt}
            </span>
          </button>
        ))}
      </div>

      {/* next button (only after answering) */}
      {selected !== null && (
        <div className="flex justify-end">
          <button
            onClick={handleNext}
            className="text-xs font-semibold tracking-widest uppercase px-5 py-2 rounded-full transition-all active:scale-95"
            style={{ background: `${meta.color}22`, color: meta.color, border: `1px solid ${meta.color}44` }}
          >
            {current + 1 >= questions.length ? 'See results' : 'Next →'}
          </button>
        </div>
      )}
    </div>
  );
}

export function QuizCardSkeleton() {
  return (
    <div className="rounded-2xl p-5 shadow-xl bite-loading" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 w-28 rounded-full" style={{ background: 'var(--bg-skel)' }} />
        <div className="h-4 w-10 rounded" style={{ background: 'var(--bg-skel)' }} />
      </div>
      <div className="h-5 w-full rounded mb-2" style={{ background: 'var(--bg-skel)' }} />
      <div className="h-5 w-4/5 rounded mb-5" style={{ background: 'var(--bg-skel)' }} />
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-12 rounded-xl mb-2.5" style={{ background: 'var(--bg-skel)' }} />
      ))}
    </div>
  );
}
