import * as React from 'react';
import Head from 'next/head';

const domainName = `jackyef.com`;

export const CommonMetaTags = () => {
  const themeMetaRef = React.useRef<HTMLMetaElement>(null);

  // React.useEffect(() => {
  //   const themeColor = colorMode === 'light' ? '#fff' : '#1A202C';

  //   const metaThemeTag = document.querySelector('meta[name="theme-color"]');
  //   metaThemeTag?.setAttribute('content', themeColor);
  // })

  return (
    <Head>
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
      />
      <link rel="manifest" href="/manifest.json" />
      <meta name="mobile-web-app-capable" content="yes" />
      {/* Default before client hydration; ThemeColorMeta keeps it in sync. */}
      <meta ref={themeMetaRef} name="theme-color" content="#f4f1ea" />
      {/* One apple-touch size covers modern iOS; the old 9-size ladder mostly
          duplicated the same asset under different names. */}
      <link
        rel="apple-touch-icon"
        sizes="180x180"
        href="/apple-icon-180x180.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="192x192"
        href="/android-icon-192x192.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
        href="/favicon-32x32-2.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="16x16"
        href="/favicon-16x16-2.png"
      />

      {/* Used for webmention login via indielogin.com */}
      <link href="https://github.com/jackyef" rel="me authn" />

      <link
        rel="webmention"
        href={`https://webmention.io/${domainName}/webmention`}
      />
      <link
        rel="pingback"
        href={`https://webmention.io/${domainName}/xmlrpc`}
      />

      {/* indieauth auth */}
      <link rel="authorization_endpoint" href="https://indieauth.com/auth" />
      <link rel="token_endpoint" href="https://tokens.indieauth.com/token" />

      <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
      <link rel="alternate" type="application/rss+xml" href="/feed.xml" />
      <meta name="msapplication-TileColor" content="#ffffff" />
      <meta name="msapplication-TileImage" content="/ms-icon-144x144.png" />
      <meta name="apple-mobile-web-app-title" content="jackyef" />
      <meta name="application-name" content="jackyef" />
    </Head>
  );
};
