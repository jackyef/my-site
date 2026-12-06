import dynamic from 'next/dynamic';
import { Suspense, useEffect, useState } from 'react';

import { QueryProvider } from '@/components/QueryProvider';

import { useCommandPaletteContext } from './hooks/useCommandPaletteContext';

const _CommandPalette = dynamic(() => import('./CommandPalette'), {
  ssr: false,
});

/**
 * Defer the Radix Dialog + search UI until the palette has been opened once.
 * ⌘K is handled in the provider, so this can stay unmounted on first paint.
 */
export const CommandPalette = () => {
  const { isOpen } = useCommandPaletteContext();
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (isOpen) setShouldLoad(true);
  }, [isOpen]);

  if (!shouldLoad) return null;

  return (
    <QueryProvider>
      <Suspense fallback={null}>
        <_CommandPalette />
      </Suspense>
    </QueryProvider>
  );
};
