import Head from 'next/head';
import Script from 'next/script';
import { Analytics as VercelAnalytics } from '@vercel/analytics/react';

import { isProd } from '@/utils/constants';

export const Analytics = () => {
  return isProd ? (
    <>
      <Head>
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </Head>
      {/* Queue early so PWA install / other beacons can buffer before GA loads.
          Only the network fetch is deferred. */}
      <Script id="gtag-init" strategy="beforeInteractive">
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

      {/* TODO: Trying this out for now. Might remove later */}
      <VercelAnalytics />
    </>
  ) : null;
};
