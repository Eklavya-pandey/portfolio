import React, { createContext, useContext, useState } from 'react';
import { editorialMusic } from '../themes/editorial/editorialMusic';

export const ThemeContext = createContext();

export const THEMES = {
  WINDOWS98: 'windows98',
  EDITORIAL: 'editorial',
  GAMING: 'gaming',
  DESIGNFILE: 'designfile',
  SCROLL3D: 'scroll3d'
};

export function ThemeProvider({ children }) {
  const getInitialTheme = () => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const urlTheme = params.get('theme');
        if (urlTheme && Object.values(THEMES).includes(urlTheme.toLowerCase())) {
          // Kept for this visit, otherwise a reload without ?theme= lands somewhere else
          sessionStorage.setItem('naveen_portfolio_theme', urlTheme.toLowerCase());
          return urlTheme.toLowerCase();
        }
        const sessionTheme = sessionStorage.getItem('naveen_portfolio_theme');
        if (sessionTheme && Object.values(THEMES).includes(sessionTheme)) {
          return sessionTheme;
        }
        const savedTheme = localStorage.getItem('naveen_portfolio_theme');
        if (savedTheme && Object.values(THEMES).includes(savedTheme)) {
          return savedTheme;
        }
      }
    } catch {
      // Fallback
    }
    // The front door is the game. A shared link to an inner page opens the theme that has that page
    const path = typeof window === 'undefined' ? '/' : window.location.pathname;
    return path === '/' || path === '/index.html' ? THEMES.GAMING : THEMES.EDITORIAL;
  };

  const [theme, setTheme] = useState(getInitialTheme);

  const switchTheme = (newTheme) => {
    if (Object.values(THEMES).includes(newTheme)) {
      if (newTheme !== THEMES.EDITORIAL) {
        editorialMusic.pause();
      } else {
        editorialMusic.play();
      }
      setTheme(newTheme);
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('naveen_portfolio_theme', newTheme);
          localStorage.setItem('naveen_portfolio_theme', newTheme);
          // Keep ?theme= in step, otherwise a reload brings the previous theme back
          const url = new URL(window.location.href);
          if (url.searchParams.has('theme')) {
            url.searchParams.set('theme', newTheme);
            window.history.replaceState(window.history.state, '', url);
          }
        }
      } catch {
        // Fallback
      }
    }
  };

  return (
    <ThemeContext.Provider value={{
      theme,
      currentTheme: theme,
      setTheme: switchTheme,
      switchTheme,
      availableThemes: THEMES,
      THEMES
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
