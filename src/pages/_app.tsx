import type { AppProps } from 'next/app';

import { Analytics } from '@/components/Analytics/Analytics';
import { CommonMetaTags } from '@/components/Seo/CommonMetaTags';
import { ThemeColorMeta } from '@/components/Seo/ThemeColorMeta';
import { CommandPalette } from '@/components/CommandPalette';
import { CommandPaletteProvider } from '@/components/CommandPalette/CommandPaletteProvider';
import { AppShell } from '@/components/layout/AppShell';
import { LazyToaster } from '@/components/Toaster/LazyToaster';

import { isProd } from '@/utils/constants';
import { fontsClasses } from '@/utils/fonts';
import '@/styles/globals.css';
// Pages-router only allows global CSS from `_app`. Kept as its own file so the
// typography plugin + long-form overrides stay out of the design-token soup,
// even though they still ship on every route.
import '@/styles/prose.css';

const MyApp = ({ Component, pageProps }: AppProps) => {
  return (
    // Font variable classes here ensure Next.js injects the @font-face CSS.
    <div className={fontsClasses}>
      <LazyToaster />
      <CommandPaletteProvider>
        <CommonMetaTags />
        <ThemeColorMeta />
        <AppShell>
          <Component {...pageProps} />
        </AppShell>
        <CommandPalette />
        {isProd ? <Analytics /> : null}
      </CommandPaletteProvider>
    </div>
  );
};

export default MyApp;
