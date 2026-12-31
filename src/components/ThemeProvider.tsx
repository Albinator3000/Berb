'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'night' | 'day';

const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: 'night',
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('night');

  useEffect(() => {
    const stored = localStorage.getItem('birb-theme') as Theme | null;
    if (stored === 'day' || stored === 'night') {
      setTheme(stored);
      document.documentElement.setAttribute('data-theme', stored);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('birb-theme', theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === 'night' ? 'day' : 'night'));

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
