'use client';

import { useState, useEffect } from 'react';

interface WordData {
  word: string;
  partOfSpeech: string;
  phonetic: string | null;
  definition: string;
  etymology: string | null;
  example: string;
}

export function WordOfDay() {
  const [word, setWord] = useState<WordData | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const localDate = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local timezone
    fetch(`/api/word-of-day?date=${localDate}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.word) setWord(data as WordData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div
        className="rounded-xl px-4 py-2.5 mb-4 animate-pulse"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
      >
        <div className="h-3 w-24 rounded" style={{ background: 'var(--bg-skel)' }} />
      </div>
    );
  }

  if (!word) return null;

  return (
    <button
      onClick={() => setExpanded((e) => !e)}
      className="w-full text-left rounded-xl px-4 transition-all duration-300 active:scale-[0.98]"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        paddingTop: expanded ? '14px' : '10px',
        paddingBottom: expanded ? '14px' : '10px',
        marginBottom: '16px',
      }}
    >
      {/* collapsed: single row */}
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
            word
          </span>
          <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
            {word.word}
          </span>
          {word.phonetic && (
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {word.phonetic}
            </span>
          )}
          <span className="text-[10px] italic" style={{ color: 'var(--text-muted)' }}>
            {word.partOfSpeech}
          </span>
        </div>
        <span
          className="text-xs transition-transform duration-300"
          style={{
            color: 'var(--text-muted)',
            display: 'inline-block',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        >
          ↓
        </span>
      </div>

      {/* expanded content */}
      {expanded && (
        <div className="mt-3 space-y-2">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
            {word.definition}
          </p>
          {word.etymology && (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="font-semibold tracking-wide uppercase" style={{ fontSize: '9px' }}>origin </span>
              {word.etymology}
            </p>
          )}
          <p className="text-xs italic border-l-2 pl-3" style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}>
            {word.example}
          </p>
        </div>
      )}
    </button>
  );
}
