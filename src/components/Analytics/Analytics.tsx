import Head from 'next/head';
import Script from 'next/script';

import { isProd } from '@/utils/constants';

/**
 * Single analytics path (gtag). Vercel Analytics was dual-instrumenting the
 * same sessions for little extra signal — drop it to save a third-party
 * script on every page.
 */
export const Analytics = () => {
  return isProd ? (
    <>
      <Head>
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </Head>
      {/* Stub after hydration so it never blocks first paint; queue still
          buffers beacons until the lazy loader arrives. */}
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', 'G-6CK1QFKMHJ');
        `}
      </Script>
      <Script
        strategy="lazyOnload"
        src="https://www.googletagmanager.com/gtag/js?id=G-6CK1QFKMHJ"
      />
    </>
  ) : null;
};
