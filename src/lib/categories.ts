export const CATEGORIES = [
  'culture',
  'social-wit',
  'soccer',
  'music-production',
  'poker',
  'music',
  'tech-tools',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_META: Record<Category, { label: string; color: string; bg: string; emoji: string; desc: string }> = {
  culture: {
    label: 'Culture',
    color: '#7c3aed',
    bg: 'bg-violet-600',
    emoji: '🌍',
    desc: 'Expanding perspectives',
  },
  'social-wit': {
    label: 'Social Wit',
    color: '#d97706',
    bg: 'bg-amber-600',
    emoji: '🎭',
    desc: 'Clever social responses',
  },
  soccer: {
    label: 'Soccer',
    color: '#059669',
    bg: 'bg-emerald-600',
    emoji: '⚽',
    desc: 'Semi-pro sports & investing',
  },
  'music-production': {
    label: 'Music Production',
    color: '#0284c7',
    bg: 'bg-sky-600',
    emoji: '🎧',
    desc: 'DJing & production tips',
  },
  poker: {
    label: 'Poker',
    color: '#dc2626',
    bg: 'bg-red-600',
    emoji: '♠️',
    desc: 'Strategy & mindset',
  },
  music: {
    label: 'Music',
    color: '#db2777',
    bg: 'bg-pink-600',
    emoji: '🎵',
    desc: 'Ear training & discovery',
  },
  'tech-tools': {
    label: 'Tech Tools',
    color: '#0891b2',
    bg: 'bg-cyan-600',
    emoji: '🛠️',
    desc: 'AI, emerging tech & life ops',
  },
};

export function randomCategory(): Category {
  return CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
}
