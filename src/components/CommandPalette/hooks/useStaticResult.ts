import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';

import { PageData } from '../../../../types/types';
import { filterValidQueries } from '../constants/actions';
import { filterExternalLinks } from '../constants/externalLinks';
import { filterPages, PAGES } from '../constants/pages';

export const useStaticResult = ({ query }: { query: string }) => {
  const router = useRouter();
  const [recent, setRecent] = useState<PageData[]>([]);

  // Keep a short history for this tab, without persisting browsing activity.
  useEffect(() => {
    const remember = () => {
      const link = router.pathname;
      const title =
        PAGES.find((page) => page.link === link)?.title ??
        (link.startsWith('/posts/')
          ? document.querySelector('article h1')?.textContent
          : null);
      if (!title) return;
      setRecent((previous) =>
        [
          { link, title, description: '' },
          ...previous.filter((page) => page.link !== link),
        ].slice(0, 4),
      );
    };
    router.events.on('routeChangeStart', remember);
    return () => router.events.off('routeChangeStart', remember);
  }, [router]);

  return useMemo(() => {
    const recentPages = query
      ? []
      : recent.filter((page) => page.link !== router.pathname).slice(0, 3);
    return {
      recentPages,
      actionQueries: query ? filterValidQueries(query, router) : [],
      pageSearchResult: query
        ? filterPages(query)
        : PAGES.filter(
            (page) =>
              page.link !== router.pathname &&
              !recentPages.some((item) => item.link === page.link),
          )
            .slice(0, 5)
            .map((page) => ({ ...page, description: '' })),
      externalLinkResult: query ? filterExternalLinks(query) : [],
    };
  }, [query, recent, router]);
};
