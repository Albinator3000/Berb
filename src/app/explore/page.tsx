'use client';

import { useState } from 'react';
import { Reginald } from '@/components/mascots/Reginald';
import { BiteCard, BiteCardSkeleton, BiteData } from '@/components/BiteCard';
import { CATEGORIES, CATEGORY_META } from '@/lib/categories';

export default function ExplorePage() {
  const [activeBite, setActiveBite] = useState<BiteData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const handleCategoryTap = async (category: string) => {
    setActiveCategory(category);
    setLoading(true);
    setActiveBite(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category }),
      });
      if (!res.ok) throw new Error('Failed');
      const bite: BiteData = await res.json();
      setActiveBite(bite);
    } catch {
      setActiveBite(null);
    } finally {
      setLoading(false);
    }
  };

  const handleMoreBite = async () => {
    if (!activeCategory) return;
    await handleCategoryTap(activeCategory);
  };

  return (
    <div className="flex flex-col min-h-screen px-4 pt-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Explore</h1>
          <p className="text-xs text-[#555] mt-0.5">Tap a category to learn something new</p>
        </div>
      </div>

      {/* Reginald mascot */}
      <div className="flex justify-center mb-5">
        <Reginald size={100} />
      </div>

      {/* Category grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryTap(cat)}
              disabled={loading}
              className="relative p-4 rounded-2xl text-left transition-all duration-200 active:scale-95 disabled:opacity-50"
              style={{
                background: isActive ? `${meta.color}22` : '#1a1a1a',
                border: `1.5px solid ${isActive ? meta.color : meta.color + '33'}`,
                boxShadow: isActive ? `0 0 16px ${meta.color}30` : 'none',
              }}
            >
              <div className="text-2xl mb-2">{meta.emoji}</div>
              <div className="font-semibold text-sm text-white leading-tight">{meta.label}</div>
              <div className="text-xs text-[#666] mt-0.5 leading-tight">{meta.desc}</div>
              {isActive && (
                <div
                  className="absolute top-2 right-2 w-2 h-2 rounded-full"
                  style={{ background: meta.color }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Result area */}
      {activeCategory && (
        <div className="animate-slide-up">
          {loading ? (
            <BiteCardSkeleton />
          ) : activeBite ? (
            <>
              <BiteCard
                key={activeBite.id}
                bite={activeBite}
                animationClass="animate-fade-in"
              />
              <div className="flex justify-center mt-4">
                <button
                  onClick={handleMoreBite}
                  disabled={loading}
                  className="text-xs text-[#444] hover:text-[#666] transition-colors px-4 py-2 rounded-full border border-[#222] active:scale-95"
                >
                  ↻ Another {CATEGORY_META[activeCategory as keyof typeof CATEGORY_META]?.label} bite
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
