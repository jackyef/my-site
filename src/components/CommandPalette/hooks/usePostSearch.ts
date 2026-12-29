import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { PageData } from '../../../../types/types';

export const postSearchUrl = (term: string) =>
  `/api/search?${new URLSearchParams({ q: term.trim() })}`;

export const usePostSearch = (query: string) => {
  const enabled = Boolean(query.trim());
  const finalUrl = postSearchUrl(query);

  const { isPending, isError, data, error, refetch } = useQuery<PageData[]>({
    queryKey: [finalUrl],
    queryFn: ({ signal }) => {
      return fetch(finalUrl, { signal })
        .then((res) => {
          if (!res.ok) {
            throw new Error(res.statusText);
          }

          return res.json();
        })
        .then((json) => json.data)
        .catch(() => {
          throw new Error('Network error');
        });
    },
    enabled,
    staleTime: Infinity,
    placeholderData: keepPreviousData,
    retry: false,
  });

  return {
    isLoading: enabled && isPending,
    isError,
    data: enabled && !isError ? data || [] : [],
    error,
    refetch,
  };
};
