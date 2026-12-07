import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import { markToasterReady, onToastRequested } from '@/lib/toast';

/**
 * Toasts are rare (copy actions on /design and labs). Keep react-hot-toast
 * off every route until something actually calls toast().
 */
const Toaster = dynamic(
  () => import('react-hot-toast').then((m) => m.Toaster),
  { ssr: false },
);

export function LazyToaster() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    return onToastRequested(() => setMounted(true));
  }, []);

  useEffect(() => {
    if (mounted) markToasterReady();
  }, [mounted]);

  if (!mounted) return null;
  return <Toaster />;
}
