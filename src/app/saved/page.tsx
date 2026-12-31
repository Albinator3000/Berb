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
    <div className="flex flex-col min-h-dvh px-4 pt-8 pb-6" style={{ color: 'var(--text)' }}>
      <div className="mb-5">
        <h1 className="text-lg font-bold tracking-widest uppercase mb-1" style={{ letterSpacing: '0.18em' }}>
          saved
        </h1>
        <p className="text-[11px] tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
          your bookmarked bites
        </p>
      </div>

      <div className="flex justify-center mb-5">
        <Mapple size={100} />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-48 rounded-2xl bite-loading" style={{ background: 'var(--bg-card)' }} />
          ))}
        </div>
      ) : savedBites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: 'var(--text-muted)' }}>
            nothing saved yet
          </p>
          <p className="text-[11px] leading-relaxed max-w-xs" style={{ color: 'var(--text-muted)' }}>
            Tap the bookmark on any bite card to save it here.
          </p>
        </div>
      ) : (
        <>
          <p className="text-[9px] font-bold tracking-widest uppercase mb-4" style={{ color: 'var(--text-muted)' }}>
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
