export const CATEGORIES = [
  'books',
  'world',
  'art-culture',
  'technology',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_META: Record<Category, { label: string; color: string; bg: string; emoji: string; desc: string }> = {
  books: {
    label: 'Books',
    color: '#d97706',
    bg: 'bg-amber-600',
    emoji: '📖',
    desc: 'Insights from great books',
  },
  world: {
    label: 'World',
    color: '#059669',
    bg: 'bg-emerald-600',
    emoji: '🌍',
    desc: 'News & current events',
  },
  'art-culture': {
    label: 'Art & Culture',
    color: '#db2777',
    bg: 'bg-pink-600',
    emoji: '🎨',
    desc: 'Art, film, music, design',
  },
  technology: {
    label: 'Technology',
    color: '#0284c7',
    bg: 'bg-sky-600',
    emoji: '⚡',
    desc: 'AI, tech & innovation',
  },
};

export function randomCategory(): Category {
  return CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
}
