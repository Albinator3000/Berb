'use client';

import { useState } from 'react';
import { CATEGORY_META } from '@/lib/categories';

export interface BiteData {
  id: string;
  category: string;
  title: string;
  body: string;
  actionable: string;
  source?: string | null;
  depth?: 1 | 2 | 3;
  saved?: boolean;
}

interface BiteCardProps {
  bite: BiteData;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSaveToggle?: (id: string, saved: boolean) => void;
  animationClass?: string;
}

export function BiteCard({
  bite,
  onSwipeLeft,
  onSwipeRight,
  onSaveToggle,
  animationClass = '',
}: BiteCardProps) {
  const [isSaved, setIsSaved] = useState(bite.saved ?? false);
  const [saving, setSaving] = useState(false);

  const meta = CATEGORY_META[bite.category as keyof typeof CATEGORY_META] ?? {
    label: bite.category,
    color: '#7c3aed',
    emoji: '💡',
  };

  const touchStartX = { current: 0 };
  const touchStartY = { current: 0 };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    const dy = Math.abs(touchStartY.current - e.changedTouches[0].clientY);
    if (dy > 60) return; // vertical scroll, ignore
    if (dx > 55 && onSwipeLeft) onSwipeLeft();
    else if (dx < -55 && onSwipeRight) onSwipeRight();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' && onSwipeRight) onSwipeRight();
    if (e.key === 'ArrowRight' && onSwipeLeft) onSwipeLeft();
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/bites/${bite.id}/save`, { method: 'POST' });
      if (res.ok) {
        const { saved } = await res.json();
        setIsSaved(saved);
        onSaveToggle?.(bite.id, saved);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`relative bg-[#1a1a1a] rounded-2xl p-5 shadow-2xl cursor-grab active:cursor-grabbing select-none ${animationClass}`}
      style={{ border: `1px solid ${meta.color}22` }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="article"
      aria-label={bite.title}
    >
      {/* Top row: category pill + bookmark */}
      <div className="flex items-center justify-between mb-4">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide"
          style={{ background: `${meta.color}22`, color: meta.color, border: `1px solid ${meta.color}44` }}
        >
          <span>{meta.emoji}</span>
          <span>{meta.label}</span>
          {bite.depth && bite.depth > 1 && (
            <span style={{ opacity: 0.7 }}>{'·'.repeat(bite.depth - 1)}</span>
          )}
        </span>

        <button
          onClick={handleSave}
          disabled={saving}
          className="p-2 rounded-xl transition-all duration-200 active:scale-90"
          style={{ background: isSaved ? `${meta.color}22` : 'transparent' }}
          aria-label={isSaved ? 'Remove from saved' : 'Save bite'}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={isSaved ? meta.color : 'none'}
            stroke={isSaved ? meta.color : '#555'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
          </svg>
        </button>
      </div>

      {/* Title */}
      <h2 className="text-xl font-bold text-white mb-3 leading-tight">{bite.title}</h2>

      {/* Body */}
      <p className="text-sm text-[#aaa] leading-relaxed mb-3">{bite.body}</p>

      {/* Source attribution (books category) */}
      {bite.source && (
        <p className="text-xs text-[#555] italic mb-4">— {bite.source}</p>
      )}

      {/* Actionable tip */}
      <div
        className="rounded-xl p-3.5"
        style={{ background: `${meta.color}14`, borderLeft: `3px solid ${meta.color}` }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: meta.color }}>
          Try today
        </p>
        <p className="text-sm text-[#ccc] leading-relaxed">{bite.actionable}</p>
      </div>

      {/* Swipe hint (shown only on first render) */}
      {(onSwipeLeft || onSwipeRight) && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="text-xs text-[#444]">← swipe for more →</span>
        </div>
      )}
    </div>
  );
}

export function BiteCardSkeleton() {
  return (
    <div className="bg-[#1a1a1a] rounded-2xl p-5 shadow-2xl border border-white/5 bite-loading">
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 w-28 rounded-full bg-[#2a2a2a]" />
        <div className="h-8 w-8 rounded-xl bg-[#2a2a2a]" />
      </div>
      <div className="h-7 w-3/4 rounded-lg bg-[#2a2a2a] mb-3" />
      <div className="space-y-2 mb-5">
        <div className="h-4 w-full rounded bg-[#2a2a2a]" />
        <div className="h-4 w-5/6 rounded bg-[#2a2a2a]" />
        <div className="h-4 w-4/6 rounded bg-[#2a2a2a]" />
      </div>
      <div className="rounded-xl p-3.5 bg-[#222]">
        <div className="h-3 w-16 rounded bg-[#2a2a2a] mb-2" />
        <div className="h-4 w-full rounded bg-[#2a2a2a]" />
      </div>
    </div>
  );
}
