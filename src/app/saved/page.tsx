'use client';

import { useState, useEffect } from 'react';
import { Mapple } from '@/components/mascots/Mapple';
import { BiteCard, BiteData } from '@/components/BiteCard';

export default function SavedPage() {
  const [savedBites, setSavedBites] = useState<BiteData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bites/saved')
      .then((r) => r.json())
      .then((data: BiteData[]) => setSavedBites(data))
      .catch(() => setSavedBites([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveToggle = (id: string, saved: boolean) => {
    if (!saved) {
      setSavedBites((prev) => prev.filter((b) => b.id !== id));
    }
  };

  return (
    <div className="flex flex-col min-h-screen px-4 pt-10">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white tracking-tight">Saved</h1>
        <p className="text-xs text-[#555] mt-0.5">Your bookmarked knowledge bites</p>
      </div>

      {/* Mapple mascot */}
      <div className="flex justify-center mb-5">
        <Mapple size={100} />
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-48 bg-[#1a1a1a] rounded-2xl bite-loading" />
          ))}
        </div>
      ) : savedBites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="text-5xl mb-4">🔖</div>
          <h2 className="text-lg font-semibold text-[#aaa] mb-2">Nothing saved yet</h2>
          <p className="text-sm text-[#555] leading-relaxed max-w-xs">
            Tap the bookmark icon on any bite card to save it here for later.
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs text-[#444] mb-4">
            {savedBites.length} bite{savedBites.length !== 1 ? 's' : ''} saved
          </p>
          <div className="space-y-3">
            {savedBites.map((bite) => (
              <BiteCard
                key={bite.id}
                bite={{ ...bite, saved: true }}
                onSaveToggle={handleSaveToggle}
                animationClass="animate-fade-in"
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
