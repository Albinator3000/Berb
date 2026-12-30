'use client';

import { useState, useEffect, useCallback } from 'react';
import { Kim } from '@/components/mascots/Kim';
import { BiteCard, BiteCardSkeleton, BiteData } from '@/components/BiteCard';
import { CATEGORIES, randomCategory } from '@/lib/categories';

export default function HomePage() {
  const [bites, setBites] = useState<BiteData[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [animClass, setAnimClass] = useState('animate-fade-in');
  const [kimWink, setKimWink] = useState(false);

  const generateBite = useCallback(async (category?: string) => {
    setLoading(true);
    try {
      const cat = category ?? randomCategory();
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: cat }),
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
        // Trigger Kim wink after bite loads
        setTimeout(() => {
          setKimWink(true);
          setTimeout(() => setKimWink(false), 1200);
        }, 800);
      }
    });
  }, [generateBite]);

  const handleSwipeLeft = async () => {
    if (index < bites.length - 1) {
      setAnimClass('card-enter-left');
      setIndex((i) => i + 1);
    } else {
      setAnimClass('');
      const bite = await generateBite(CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]);
      if (bite) {
        setBites((prev) => [...prev, bite]);
        setIndex((i) => i + 1);
        setAnimClass('card-enter-left');
        setKimWink(true);
        setTimeout(() => setKimWink(false), 1200);
      }
    }
  };

  const handleSwipeRight = () => {
    if (index > 0) {
      setAnimClass('card-enter-right');
      setIndex((i) => i - 1);
    }
  };

  const currentBite = bites[index];
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="flex flex-col min-h-screen px-4 pt-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            🐦 Berd
          </h1>
          <p className="text-xs text-[#555] mt-0.5">{dateLabel}</p>
        </div>
        <div className="text-right">
          <span className="text-xs text-[#444] font-medium">Daily Bite</span>
        </div>
      </div>

      {/* Kim mascot */}
      <div className="flex justify-center mb-6">
        <Kim size={110} wink={kimWink} />
      </div>

      {/* Bite card */}
      <div className="flex-1">
        {loading ? (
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
          <div className="text-center py-12 text-[#555]">
            <p className="text-lg mb-2">Couldn&apos;t load a bite</p>
            <p className="text-sm">Check your ANTHROPIC_API_KEY</p>
          </div>
        )}
      </div>

      {/* Navigation dots */}
      {bites.length > 1 && (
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
                  background: actualIndex === index ? '#f5f5f5' : '#333',
                }}
              />
            );
          })}
        </div>
      )}

      {/* Refresh button */}
      <div className="flex justify-center pb-4">
        <button
          onClick={() => {
            setAnimClass('');
            generateBite().then((bite) => {
              if (bite) {
                setBites([bite]);
                setIndex(0);
                setAnimClass('animate-fade-in');
                setKimWink(true);
                setTimeout(() => setKimWink(false), 1200);
              }
            });
          }}
          disabled={loading}
          className="text-xs text-[#444] hover:text-[#666] transition-colors px-4 py-2 rounded-full border border-[#222] active:scale-95 disabled:opacity-30"
        >
          {loading ? 'Loading...' : '↻ New bite'}
        </button>
      </div>
    </div>
  );
}
