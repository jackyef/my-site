import { useRef, useLayoutEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useRouter } from 'next/router';

interface ContentAreaProps {
  children: ReactNode;
  keyboard: boolean;
}

// Only lift visible titles or previews out of the page snapshot.
function visibleElement(main: HTMLElement, selector: string) {
  const element = main.querySelector<HTMLElement>(selector);
  if (!element) return;
  const bounds = element.getBoundingClientRect();
  if (bounds.bottom > 0 && bounds.top < main.clientHeight) return element;
}

export function ContentArea({ children, keyboard }: ContentAreaProps) {
  const ref = useRef<HTMLElement>(null);
  const { pathname, asPath } = useRouter();
  const [page, setPage] = useState({ pathname, children, asPath });
  const displayed = page.pathname;
  if (
    displayed === pathname &&
    (page.children !== children || page.asPath !== asPath)
  ) {
    setPage({ pathname, children, asPath });
  }
  const positions = useRef(new Map<string, number>());
  const entry = useRef<string | undefined>(undefined);
  const cancel = useRef<(() => void) | null>(null);

  // The scroll container survives navigation. Restore each history entry
  // after React commits, before the browser takes the destination snapshot.
  useLayoutEffect(() => {
    const key = history.state?.key;
    if (entry.current && entry.current !== key && !location.hash) {
      ref.current?.scrollTo({
        top: positions.current.get(key) ?? 0,
        behavior: 'instant',
      });
    }
    entry.current = key;
  }, [page.asPath]);

  // Next has loaded the destination. Hold the outgoing tree for one snapshot
  // and commit the new tree inside the browser's update callback.
  useLayoutEffect(() => {
    if (displayed === pathname) return;
    cancel.current?.();
    const main = ref.current!;
    if (entry.current) positions.current.set(entry.current, main.scrollTop);
    const showPage = () => setPage({ pathname, children, asPath });
    const root = document.documentElement;
    if (
      keyboard ||
      !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      asPath.includes('#')
    ) {
      showPage();
      return;
    }

    const paths = [displayed, pathname];
    const post = paths.find((path) => path.startsWith('/posts/'));
    const lab = paths.includes('/experiments')
      ? paths.find((path) => path.startsWith('/experiments/'))
      : undefined;
    const title =
      post && paths.some((path) => ['/', '/blog', '/about'].includes(path))
        ? post
        : undefined;
    const selector = lab
      ? `[data-lab="${CSS.escape(lab)}"] [data-lab-stage]`
      : title
        ? `[data-post-title="${CSS.escape(title)}"]`
        : '';
    const name = lab ? 'lab-preview' : 'post-title';
    const from = selector ? visibleElement(main, selector) : undefined;
    const origin = from?.getBoundingClientRect();
    if (from && lab) {
      root.style.setProperty(
        '--lab-background',
        getComputedStyle(from).backgroundColor,
      );
    }
    if (from) from.style.viewTransitionName = name;
    root.dataset.pageTransition = '';
    let to: HTMLElement | undefined;
    let released = false;
    let committed = false;
    const transition = document.startViewTransition(() => {
      if (released) return;
      committed = true;
      flushSync(showPage);
      if (from) {
        to = visibleElement(main, selector);
        if (to) to.style.viewTransitionName = name;
        if (to && lab) root.dataset.pageTransition = 'lab';
        if (to && origin && title) {
          const opening = pathname === post;
          const destination = to.getBoundingClientRect();
          const row = opening ? origin : destination;
          const heading = opening ? destination : origin;
          root.dataset.pageTransition = opening ? 'open-post' : 'close-post';
          const distance = Math.hypot(
            row.left - heading.left,
            row.top - heading.top,
          );
          root.style.setProperty(
            '--title-travel',
            `${Math.min(360, 220 + distance * 0.2)}ms`,
          );
          for (const [name, rect] of [
            ['row', row],
            ['heading', heading],
          ] as const) {
            root.style.setProperty(
              `--${name}-position`,
              `translate(${rect.left}px, ${rect.top}px)`,
            );
            root.style.setProperty(`--${name}-width`, `${rect.width}px`);
          }
        }
      }
    });
    const release = () => {
      if (released) return;
      released = true;
      cancel.current = null;
      delete root.dataset.pageTransition;
      if (to && title) {
        root.style.removeProperty('--title-travel');
        for (const name of ['row', 'heading']) {
          for (const prop of ['position', 'width']) {
            root.style.removeProperty(`--${name}-${prop}`);
          }
        }
      }
      if (lab) root.style.removeProperty('--lab-background');
      if (from) from.style.viewTransitionName = '';
      if (to) to.style.viewTransitionName = '';
    };
    cancel.current = () => {
      transition.skipTransition();
      release();
    };
    transition.finished.then(release, release);

    // A second navigation can return to the displayed page before capture.
    return () => {
      if (!committed && !released) cancel.current?.();
    };
  }, [children, pathname, displayed, asPath, keyboard]);

  const grid = useRef<HTMLSpanElement>(null);
  return (
    <div
      className="blueprint-bg relative isolate min-w-0 flex-1"
      onPointerMove={(event) => {
        const layer = grid.current;
        if (event.pointerType !== 'mouse' || !layer || !layer.offsetWidth)
          return;
        const rect = layer.getBoundingClientRect();
        layer.style.setProperty(
          '--pointer-x',
          event.clientX - rect.left + 'px',
        );
        layer.style.setProperty('--pointer-y', event.clientY - rect.top + 'px');
      }}
    >
      <span aria-hidden ref={grid} className="grid-highlight blueprint-bg" />
      <main
        id="main-content"
        ref={ref}
        className="content-area h-dvh flex flex-col overflow-y-auto pb-[calc(6rem+env(safe-area-inset-bottom))] scroll-pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0 md:scroll-pb-4 motion-safe:scroll-smooth"
      >
        {page.children}
      </main>
    </div>
  );
}
