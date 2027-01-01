import {
  Bricolage_Grotesque,
  Figtree,
  Fraunces,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Inter_Tight,
  JetBrains_Mono,
  Libre_Franklin,
  Public_Sans,
  Source_Sans_3,
} from 'next/font/google';

/**
 * Every face the site can render, declared once.
 *
 * The pairing is switchable at runtime, so all of these have to be in the
 * bundle — but each only defines an @font-face rule. A browser downloads a
 * font file when a rule actually matches, so visitors still fetch just the
 * pairing they use. Preload the default display and reading faces.
 */

export const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-bricolage',
  display: 'swap',
  preload: true,
});

export const fraunces = Fraunces({
  subsets: ['latin'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
  preload: false,
});

export const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-source-sans',
  display: 'swap',
  preload: false,
});

export const interTight = Inter_Tight({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-inter-tight',
  display: 'swap',
  preload: false,
});

export const publicSans = Public_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-public-sans',
  display: 'swap',
  preload: false,
});

export const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-plex-sans',
  display: 'swap',
  preload: false,
});

export const libreFranklin = Libre_Franklin({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-libre-franklin',
  display: 'swap',
  preload: false,
});

export const figtree = Figtree({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-figtree',
  display: 'swap',
  preload: true,
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  preload: false,
});

// Not variable on Google Fonts, so its weights are enumerated.
export const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
  preload: false,
});

/** Applied to <html>; defines every `--font-*` custom property at once. */
export const fontsClasses = [
  bricolage,
  fraunces,
  sourceSans,
  interTight,
  publicSans,
  plexSans,
  libreFranklin,
  figtree,
  jetbrainsMono,
  plexMono,
]
  .map((f) => f.variable)
  .join(' ');
