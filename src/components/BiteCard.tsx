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
  onFocusMore?: () => void;
  onFocusLess?: () => void;
  focusMode?: 'more' | 'less' | null;
  animationClass?: string;
}

export function BiteCard({
  bite,
  onSwipeLeft,
  onSwipeRight,
  onSaveToggle,
  onFocusMore,
  onFocusLess,
  focusMode,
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
      className={`relative rounded-2xl p-5 shadow-xl cursor-grab active:cursor-grabbing select-none ${animationClass}`}
      style={{ background: 'var(--bg-card)', border: `1px solid var(--border-card)` }}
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
          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase"
          style={{ background: `${meta.color}18`, color: meta.color, border: `1px solid ${meta.color}33` }}
        >
          {meta.label}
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
      <h2 className="text-xl font-bold mb-3 leading-tight" style={{ color: 'var(--text)' }}>{bite.title}</h2>

      {/* Body */}
      <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text-muted)' }}>{bite.body}</p>

      {/* Source attribution (books category) */}
      {bite.source && (
        <p className="text-xs italic mb-4" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>— {bite.source}</p>
      )}

      {/* Actionable tip */}
      <div
        className="rounded-xl p-3.5"
        style={{ background: `${meta.color}14`, borderLeft: `3px solid ${meta.color}` }}
      >
        <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: meta.color }}>
          Try today
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{bite.actionable}</p>
      </div>

      {/* Bottom row: swipe hint + focus buttons */}
      <div className="flex items-center justify-between mt-4">
        <span
          className="text-[11px] tracking-widest uppercase"
          style={{ color: 'var(--text-muted)', opacity: 0.35, fontFamily: 'var(--font-mono, monospace)' }}
        >
          {(onSwipeLeft || onSwipeRight) ? 'swipe' : ''}
        </span>
        {(onFocusMore || onFocusLess) && (
          <div className="flex gap-1.5">
            <button
              onClick={(e) => { e.stopPropagation(); onFocusMore?.(); }}
              className="h-6 px-3 rounded-full text-[11px] font-bold tracking-widest transition-all duration-300 active:scale-90 flex items-center justify-center"
              style={focusMode === 'more' ? {
                background: 'rgba(22,163,74,0.15)',
                border: '1px solid rgba(22,163,74,0.45)',
                color: '#16a34a',
                fontFamily: 'var(--font-mono, monospace)',
              } : {
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono, monospace)',
              }}
              aria-label="More of this topic"
            >
              +
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onFocusLess?.(); }}
              className="h-6 px-3 rounded-full text-[11px] font-bold tracking-widest transition-all duration-300 active:scale-90 flex items-center justify-center"
              style={focusMode === 'less' ? {
                background: 'rgba(220,38,38,0.15)',
                border: '1px solid rgba(220,38,38,0.45)',
                color: '#ef4444',
                fontFamily: 'var(--font-mono, monospace)',
              } : {
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono, monospace)',
              }}
              aria-label="Less of this topic"
            >
              −
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function BiteCardSkeleton() {
  return (
    <div className="rounded-2xl p-5 shadow-xl bite-loading" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 w-28 rounded-full" style={{ background: 'var(--bg-skel)' }} />
        <div className="h-8 w-8 rounded-xl" style={{ background: 'var(--bg-skel)' }} />
      </div>
      <div className="h-7 w-3/4 rounded-lg mb-3" style={{ background: 'var(--bg-skel)' }} />
      <div className="space-y-2 mb-5">
        <div className="h-4 w-full rounded" style={{ background: 'var(--bg-skel)' }} />
        <div className="h-4 w-5/6 rounded" style={{ background: 'var(--bg-skel)' }} />
        <div className="h-4 w-4/6 rounded" style={{ background: 'var(--bg-skel)' }} />
      </div>
      <div className="rounded-xl p-3.5" style={{ background: 'var(--bg-skel)' }}>
        <div className="h-3 w-16 rounded mb-2" style={{ background: 'var(--border)' }} />
        <div className="h-4 w-full rounded" style={{ background: 'var(--border)' }} />
      </div>
    </div>
  );
}
