import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Keeps children unmounted until the sentinel nears the viewport, so
 * below-fold dynamic() chunks are not requested on first paint.
 * Falls back to mounting on idle so tests, hash deep-links, and slow
 * IntersectionObserver environments still get the content.
 */
export function DeferredMount({
  children,
  rootMargin = '800px 0px',
  fallback = null,
}: {
  children: ReactNode;
  rootMargin?: string;
  fallback?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);

    // Safety net: never leave a section empty forever (e2e, deep links, etc.).
    const idle =
      typeof requestIdleCallback === 'function'
        ? requestIdleCallback(() => setReady(true), { timeout: 1500 })
        : window.setTimeout(() => setReady(true), 1500);

    return () => {
      observer.disconnect();
      if (
        typeof cancelIdleCallback === 'function' &&
        typeof idle === 'number'
      ) {
        // requestIdleCallback id
        try {
          cancelIdleCallback(idle as number);
        } catch {
          clearTimeout(idle);
        }
      } else {
        clearTimeout(idle);
      }
    };
  }, [ready, rootMargin]);

  return <div ref={ref}>{ready ? children : fallback}</div>;
}
