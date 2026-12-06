import {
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
 * pairing they're using. Opening the font picker is what pulls in the rest,
 * because it previews each name in its own face.
 *
 * `preload` is therefore reserved for the two faces every first paint needs:
 * Fraunces (in every pairing) and the default text face.
 *
 * next/font cannot subset the `wght` axis on variable fonts (it always
 * requests the full published range). Discrete weights are used where a
 * face does not need optical-sizing / true variable interpolation — that
 * ships fewer glyphs than a full 100–900 variable file.
 */

export const fraunces = Fraunces({
  subsets: ['latin'],
  // Keep opsz for hero/page-title `font-optical-sizing: auto`. Weight stays
  // the full variable range — next/font will not narrow wght alongside axes.
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
  preload: true,
});

export const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  // Default pairing stays variable + true italics — preload would fetch
  // every discrete weight×style file, which is larger than one variable
  // face. Non-default pairings below use discrete weights instead.
  style: ['normal', 'italic'],
  variable: '--font-source-sans',
  display: 'swap',
  preload: true,
});

// Non-default pairings ship roman only. Opening the font picker / switching
// still downloads the face; italic <em> uses font-synthesis: style (see
// globals.css) instead of an extra @font-face file per pairing.
// 400–700 only: cuts five unicode-range @font-face rules per pairing from
// the global stylesheet. Fraunces stays variable (hero `font-light`); sans
// `font-light` would fall back to 400 here — pin display-only light text to
// `font-serif` instead (see PlayerTitle).
export const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal'],
  variable: '--font-inter-tight',
  display: 'swap',
  preload: false,
});

export const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal'],
  variable: '--font-public-sans',
  display: 'swap',
  preload: false,
});

export const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal'],
  variable: '--font-plex-sans',
  display: 'swap',
  preload: false,
});

export const libreFranklin = Libre_Franklin({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal'],
  variable: '--font-libre-franklin',
  display: 'swap',
  preload: false,
});

export const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal'],
  variable: '--font-figtree',
  display: 'swap',
  preload: false,
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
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
