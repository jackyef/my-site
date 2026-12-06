import { useEffect } from 'react';
import { useRouter } from 'next/router';

import { useTheme, type Theme } from '@/hooks/useTheme';

const THEME_COLORS: Record<Theme, string> = {
  // Approximate hex of each theme's --color-bg for the browser chrome.
  light: '#f4f1ea',
  dim: '#2f2f3d',
  dark: '#1c1c22',
};

function applyThemeColor(theme: Theme) {
  const content = THEME_COLORS[theme];
  let meta = document.querySelector('meta[name="theme-color"]');

  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    document.head.appendChild(meta);
  }

  meta.setAttribute('content', content);
}

/**
 * Sole owner of `<meta name="theme-color">`. Kept out of `next/head` so client
 * navigations cannot reset it to a static light default.
 */
export function ThemeColorMeta() {
  const { theme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (!theme) return;

    applyThemeColor(theme);

    // next/head can rewrite <head> on route changes; re-assert after each one.
    const reassert = () => applyThemeColor(theme);
    router.events.on('routeChangeComplete', reassert);
    return () => router.events.off('routeChangeComplete', reassert);
  }, [theme, router.events]);

  return null;
}
