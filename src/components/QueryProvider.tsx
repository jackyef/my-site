import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function createClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Chess stats and link previews can sit a while; avoid refetch storms on
        // tab focus for a mostly-static personal site.
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 5,
      },
    },
  });
}

/**
 * Mount React Query only around surfaces that actually fetch (chess, palette
 * search, link previews) so it stays out of the shared shell chunk.
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
