import React, { Suspense, lazy, useEffect } from 'react';
import { useTheme, THEMES } from './context/ThemeContext';
import { markWorldSeen } from './utils/worlds';
import { editorialMusic } from './themes/editorial/editorialMusic';
import Windows98Theme from './themes/windows98/Windows98Theme';
import EditorialTheme from './themes/editorial/EditorialTheme';
import GamingTheme from './themes/gaming/GamingTheme';
import DesignFileTheme from './themes/designfile/DesignFileTheme';

// Carries the 3D library, so it only loads when someone opens it
const Scroll3DTheme = lazy(() => import('./themes/scroll3d/Scroll3DTheme'));

export default function App() {
  const { currentTheme, theme } = useTheme();
  const activeTheme = currentTheme || theme || (THEMES && THEMES.WINDOWS98);

  useEffect(() => {
    document.body.setAttribute('data-theme', activeTheme);
    markWorldSeen(activeTheme);

    // Lazy-load theme-specific Google Fonts so Editorial stays lean
    if (activeTheme === THEMES.DESIGNFILE && !document.getElementById('theme-fonts-designfile')) {
      const link = document.createElement('link');
      link.id = 'theme-fonts-designfile';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400..600&family=Shantell+Sans:wght@500;600&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:ital,wght@0,400;0,500;0,700;1,400&display=swap';
      document.head.appendChild(link);
    }
    if (activeTheme === THEMES.WINDOWS98 && !document.getElementById('theme-fonts-win98')) {
      const link = document.createElement('link');
      link.id = 'theme-fonts-win98';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap';
      document.head.appendChild(link);
    }

    if (activeTheme === THEMES.SCROLL3D && !document.getElementById('theme-fonts-scroll3d')) {
      const link = document.createElement('link');
      link.id = 'theme-fonts-scroll3d';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;800&family=JetBrains+Mono&display=swap';
      document.head.appendChild(link);
    }

    // Audio theme sync: Stop bg music when switching to themes without bg music
    if (activeTheme !== THEMES.EDITORIAL) {
      editorialMusic.pause();
    }

    // Allow scrolling on editorial/gaming themes, lock on win98 and designfile
    if ([THEMES.WINDOWS98, THEMES.DESIGNFILE, THEMES.SCROLL3D].includes(activeTheme)) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      document.documentElement.style.height = '';
      document.body.style.height = '';
      document.body.style.background = '';
    }
  }, [activeTheme]);

  switch (activeTheme) {
    case THEMES?.EDITORIAL:
      return <EditorialTheme />;
    case THEMES?.GAMING:
      return <GamingTheme />;
    case THEMES?.DESIGNFILE:
      return <DesignFileTheme />;
    case THEMES?.SCROLL3D:
      return (
        <Suspense fallback={null}>
          <Scroll3DTheme />
        </Suspense>
      );
    case THEMES?.WINDOWS98:
    default:
      return <Windows98Theme />;
  }
}
