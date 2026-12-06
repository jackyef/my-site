import { useEffect } from 'react';

import { useTheme, type Theme } from '@/hooks/useTheme';

const THEME_COLORS: Record<Theme, string> = {
  // Approximate hex of each theme's --color-bg for the browser chrome.
  light: '#f4f1ea',
  dim: '#2f2f3d',
  dark: '#1c1c22',
};

/**
 * Keeps `<meta name="theme-color">` in sync with the active palette so the
 * mobile browser chrome matches the page instead of a hard-coded dark value.
 */
export function ThemeColorMeta() {
  const { theme } = useTheme();

  useEffect(() => {
    if (!theme) return;

    const content = THEME_COLORS[theme];
    let meta = document.querySelector('meta[name="theme-color"]');

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }

    meta.setAttribute('content', content);
  }, [theme]);

  return null;
}
