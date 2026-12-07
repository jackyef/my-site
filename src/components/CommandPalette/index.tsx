import dynamic from 'next/dynamic';
import { Suspense, useEffect, useState } from 'react';

import { useCommandPaletteContext } from './hooks/useCommandPaletteContext';

// QueryProvider lives inside the dynamic CommandPalette chunk so react-query
// stays off the shared shell until the palette is opened.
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
    <Suspense fallback={null}>
      <_CommandPalette />
    </Suspense>
  );
};
