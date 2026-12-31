'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Kim } from '@/components/mascots/Kim';
import { Reginald } from '@/components/mascots/Reginald';
import { Mapple } from '@/components/mascots/Mapple';
import { BiteCard, BiteCardSkeleton, BiteData } from '@/components/BiteCard';
import { WordOfDay } from '@/components/WordOfDay';
import { QuizCard, QuizCardSkeleton, QuizQuestion } from '@/components/QuizCard';
import { CATEGORIES, randomCategory } from '@/lib/categories';
import { useTheme } from '@/components/ThemeProvider';

const MASCOTS = [Kim, Reginald, Mapple] as const;
const QUIZ_EVERY = 5; // trigger quiz after this many new bites

function formatDateLine(date: Date): { dayStr: string; dateStr: string; hh: string; mm: string } {
  const day = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const mon = date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const d = date.getDate();
  const hh = date.getHours().toString().padStart(2, '0');
  const mm = date.getMinutes().toString().padStart(2, '0');
  return { dayStr: `${day} · `, dateStr: `${mon} ${d}`, hh, mm };
}

function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  if (m > 0) return `${m}m ${s.toString().padStart(2, '0')}s`;
  return `${s}s`;
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
  );
}

type QuizState =
  | { status: 'idle' }
  | { status: 'loading'; category: string }
  | { status: 'active'; category: string; questions: QuizQuestion[] }
  | { status: 'submitting' };

export default function HomePage() {
  const { theme, toggle } = useTheme();
  const [bites, setBites] = useState<BiteData[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [animClass, setAnimClass] = useState('animate-fade-in');
  const [newBiteCount, setNewBiteCount] = useState(0);
  const [quiz, setQuiz] = useState<QuizState>({ status: 'idle' });
  const [focusMode, setFocusMode] = useState<'more' | 'less' | null>(null);
  const [focusTopic, setFocusTopic] = useState<string | null>(null);
  const lastCategory = useRef<string>(CATEGORIES[0]);

  const sessionStart = useRef(new Date());
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const mascotIndex = bites.length % 3;
  const Mascot = MASCOTS[mascotIndex];
  const isDay = theme === 'day';
  const mutedStyle = { color: 'var(--text-muted)' };

  const triggerQuiz = useCallback(async (category: string) => {
    setQuiz({ status: 'loading', category });
    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category }),
      });
      const data = await res.json();
      if (data.questions) {
        setQuiz({ status: 'active', category, questions: data.questions });
      } else {
        setQuiz({ status: 'idle' });
      }
    } catch {
      setQuiz({ status: 'idle' });
    }
  }, []);

  const handleQuizComplete = async (score: number, total: number) => {
    const category = quiz.status === 'active' ? quiz.category : lastCategory.current;
    setQuiz({ status: 'submitting' });
    try {
      await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, score, total }),
      });
    } catch { /* non-critical */ }
    setQuiz({ status: 'idle' });
  };

  const generateBite = useCallback(async (category?: string, focus?: string | null) => {
    setLoading(true);
    try {
      const cat = category ?? randomCategory();
      lastCategory.current = cat;
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: cat, focusTopic: focus ?? undefined }),
      });
      if (!res.ok) throw new Error('Failed to generate');
      const bite: BiteData = await res.json();
      return bite;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    generateBite().then((bite) => {
      if (bite) {
        setBites([bite]);
        setIndex(0);
        setNewBiteCount(1);
      }
    });
  }, [generateBite]);

  const addBite = async (category?: string, overrideFocus?: string | null) => {
    const focus = overrideFocus !== undefined ? overrideFocus : focusTopic;
    const bite = await generateBite(category, focus);
    if (!bite) return;

    setBites((prev) => [...prev, bite]);
    const nextIndex = bites.length; // will be the new last
    setIndex(nextIndex);
    setAnimClass('card-enter-left');

    const nextCount = newBiteCount + 1;
    setNewBiteCount(nextCount);

    // every QUIZ_EVERY new bites → trigger quiz
    if (nextCount % QUIZ_EVERY === 0) {
      await triggerQuiz(bite.category);
    }
  };

  const handleSwipeLeft = async () => {
    if (quiz.status !== 'idle') return;
    if (index < bites.length - 1) {
      setAnimClass('card-enter-left');
      setIndex((i) => i + 1);
    } else {
      setAnimClass('');
      await addBite(CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]);
    }
  };

  const handleSwipeRight = () => {
    if (index > 0) {
      setAnimClass('card-enter-right');
      setIndex((i) => i - 1);
    }
  };

  const currentBite = bites[index];
  const sessionMs = now.getTime() - sessionStart.current.getTime();
  const isQuizActive = quiz.status === 'loading' || quiz.status === 'active' || quiz.status === 'submitting';

  return (
    <div className="flex flex-col min-h-screen px-4 pt-8" style={{ color: 'var(--text)' }}>

      {/* ── Header ───────────────────────────────── */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="text-lg font-bold tracking-widest uppercase mb-1" style={{ letterSpacing: '0.18em' }}>
            birb
          </h1>
          {/* WED · DEC 30 · 23:45 with blinking colon */}
          <p className="text-[11px] font-medium tracking-widest uppercase mb-1 time-display" style={mutedStyle}>
            {(() => {
              const colonVisible = now.getSeconds() % 2 === 0;
              const { dayStr, dateStr, hh, mm } = formatDateLine(now);
              return (
                <>
                  {dayStr}
                  <span style={{ color: 'var(--text)' }}>{dateStr}</span>
                  {` · ${hh}`}
                  <span style={{ opacity: colonVisible ? 1 : 0, transition: 'opacity 0.1s' }}>:</span>
                  {mm}
                </>
              );
            })()}
          </p>
          <p className="text-[10px] time-display" style={mutedStyle}>
            {formatDuration(sessionMs)} on birb
          </p>
        </div>
        <button
          onClick={toggle}
          className="p-2 rounded-full transition-all duration-200 active:scale-90"
          style={{ background: 'var(--border)', color: 'var(--text-muted)' }}
          aria-label={isDay ? 'Switch to night mode' : 'Switch to day mode'}
        >
          {isDay ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>

      {/* ── Mascot ───────────────────────────────── */}
      <div className="flex justify-center mb-4">
        <Mascot size={100} />
      </div>

      {/* ── Word of the Day ───────────────────────── */}
      <WordOfDay />

      {/* ── Main card area ───────────────────────── */}
      <div className="flex-1">
        {isQuizActive ? (
          quiz.status === 'loading' || quiz.status === 'submitting' ? (
            <QuizCardSkeleton />
          ) : quiz.status === 'active' ? (
            <QuizCard
              category={quiz.category}
              questions={quiz.questions}
              onComplete={handleQuizComplete}
            />
          ) : null
        ) : loading ? (
          <BiteCardSkeleton />
        ) : currentBite ? (
          <BiteCard
            key={currentBite.id}
            bite={currentBite}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={index > 0 ? handleSwipeRight : undefined}
            animationClass={animClass}
          />
        ) : (
          <div className="text-center py-12" style={mutedStyle}>
            <p className="text-base mb-2">Could not load a bite</p>
            <p className="text-xs">Check your GOOGLE_API_KEY</p>
          </div>
        )}
      </div>

      {/* ── Nav dots ─────────────────────────────── */}
      {!isQuizActive && bites.length > 1 && (
        <div className="flex justify-center gap-1.5 py-4">
          {bites.slice(Math.max(0, index - 3), index + 4).map((_, i) => {
            const actualIndex = Math.max(0, index - 3) + i;
            return (
              <div
                key={actualIndex}
                className="rounded-full transition-all duration-300"
                style={{
                  width: actualIndex === index ? 20 : 6,
                  height: 6,
                  background: actualIndex === index ? 'var(--text)' : 'var(--border)',
                }}
              />
            );
          })}
        </div>
      )}

      {/* ── Action row: focus buttons + next bite ── */}
      {!isQuizActive && (
        <div className="flex items-center justify-between pb-4 px-1 gap-3">
          {/* Focus mode buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFocusMode('less');
                setFocusTopic(null);
                setAnimClass('');
                addBite(undefined, null);
              }}
              disabled={loading}
              className="w-8 h-8 rounded-lg text-sm font-bold transition-all duration-300 active:scale-90 disabled:opacity-30 flex items-center justify-center"
              style={focusMode === 'less' ? {
                background: 'rgba(220,38,38,0.18)',
                border: '1px solid rgba(220,38,38,0.5)',
                color: '#ef4444',
              } : {
                background: 'transparent',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
              aria-label="Less of this topic"
            >
              −
            </button>
            <button
              onClick={() => {
                const topic = currentBite?.title ?? null;
                setFocusMode('more');
                setFocusTopic(topic);
                setAnimClass('');
                addBite(currentBite?.category, topic);
              }}
              disabled={loading || !currentBite}
              className="w-8 h-8 rounded-lg text-sm font-bold transition-all duration-300 active:scale-90 disabled:opacity-30 flex items-center justify-center"
              style={focusMode === 'more' ? {
                background: 'rgba(22,163,74,0.18)',
                border: '1px solid rgba(22,163,74,0.5)',
                color: '#16a34a',
              } : {
                background: 'transparent',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
              aria-label="More of this topic"
            >
              +
            </button>
          </div>

          {/* Focus label when active */}
          {focusMode === 'more' && focusTopic && (
            <span
              className="text-[9px] font-medium tracking-wide truncate flex-1 text-center"
              style={{ color: '#16a34a', opacity: 0.8 }}
            >
              {focusTopic}
            </span>
          )}
          {focusMode !== 'more' && <span className="flex-1" />}

          {/* Next bite */}
          <button
            onClick={() => {
              setAnimClass('');
              addBite();
            }}
            disabled={loading}
            className="text-xs transition-colors px-4 py-2 rounded-full active:scale-95 disabled:opacity-30"
            style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
          >
            {loading ? 'loading...' : '↻ next bite'}
          </button>
        </div>
      )}
    </div>
  );
}
