import { useRouter } from 'next/router';
import { useEffect } from 'react';

/**
 * Forces a full document load when navigating away from a route that needs
 * its own Permissions-Policy document (e.g. speech-to-text microphone).
 * Soft client navigations would otherwise keep the previous document policy.
 */
export function HardNavOnLeave() {
  const router = useRouter();

  useEffect(() => {
    const onStart = (url: string) => {
      if (url.includes('/experiments/speech-to-text')) return;
      // Abort Next soft navigation, then hard-load the destination.
      window.location.assign(url);
      router.events.emit('routeChangeError');
      // Next expects a thrown string to cancel the transition.
      throw 'Hard navigation required for Permissions-Policy reset';
    };

    router.events.on('routeChangeStart', onStart);
    return () => {
      router.events.off('routeChangeStart', onStart);
    };
  }, [router.events]);

  return null;
}
