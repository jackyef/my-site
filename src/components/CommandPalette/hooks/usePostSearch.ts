import { useQuery } from '@tanstack/react-query';

import { PageData } from '../../../../types/types';

const empty: PageData[] = [];
const endpoint = '/api/search';

export const usePostSearch = (query: string) => {
  const finalUrl = `${endpoint}?q=${encodeURIComponent(query)}`;

  const { isPending, isError, data, error, refetch } = useQuery<PageData[]>({
    queryKey: [finalUrl],
    queryFn: () => {
      return fetch(finalUrl)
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
    enabled: Boolean(query),
    staleTime: Infinity,
    retry: false,
  });

  return {
    isLoading: Boolean(query) && isPending,
    isError,
    data: query && !isError ? data || empty : empty,
    error,
    refetch,
  };
};
