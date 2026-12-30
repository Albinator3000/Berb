import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0f0f0f',
          card: '#1a1a1a',
          elevated: '#242424',
        },
        accent: {
          culture: '#7c3aed',
          'social-wit': '#d97706',
          soccer: '#059669',
          'music-production': '#0284c7',
          poker: '#dc2626',
          music: '#db2777',
          'tech-tools': '#0891b2',
        },
      },
      animation: {
        'float-bob': 'float-bob 3s ease-in-out infinite',
        'wobble': 'wobble 2s ease-in-out infinite',
        'bounce-happy': 'bounce-happy 1.8s ease-in-out infinite',
        'blink': 'blink 4s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
      },
      keyframes: {
        'float-bob': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'wobble': {
          '0%, 100%': { transform: 'rotate(-8deg)' },
          '50%': { transform: 'rotate(8deg)' },
        },
        'bounce-happy': {
          '0%, 100%': { transform: 'translateY(0px) scaleY(1)' },
          '40%': { transform: 'translateY(-12px) scaleY(1.05)' },
          '70%': { transform: 'translateY(-4px) scaleY(0.98)' },
        },
        'blink': {
          '0%, 90%, 100%': { transform: 'scaleY(1)' },
          '95%': { transform: 'scaleY(0.08)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0px)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
