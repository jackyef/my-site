import Script from 'next/script';
import { Analytics as VercelAnalytics } from '@vercel/analytics/react';

import { isProd } from '@/utils/constants';

export const Analytics = () => {
  return isProd ? (
    <>
      {/* Idle the GA bootstrap until the browser is quiet — page chrome and
          content matter more than an early beacon. */}
      <Script
        strategy="lazyOnload"
        src="https://www.googletagmanager.com/gtag/js?id=G-6CK1QFKMHJ"
      />
      <Script id="gtag-init" strategy="lazyOnload">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-6CK1QFKMHJ');
        `}
      </Script>

      {/* TODO: Trying this out for now. Might remove later */}
      <VercelAnalytics />
    </>
  ) : null;
};
