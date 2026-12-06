import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Keeps children unmounted until the sentinel nears the viewport, so
 * below-fold dynamic() chunks are not requested on first paint.
 */
export function DeferredMount({
  children,
  rootMargin = '200px',
  fallback = null,
}: {
  children: ReactNode;
  rootMargin?: string;
  fallback?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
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
    return () => observer.disconnect();
  }, [rootMargin]);

  return <div ref={ref}>{ready ? children : fallback}</div>;
}
