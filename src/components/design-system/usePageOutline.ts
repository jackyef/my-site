import { useCallback, useEffect, useRef, useState } from 'react';

import { SECTIONS } from './constants';

export interface OutlineEntry {
  id: string;
  label: string;
  /** Sub-anchors discovered inside the section, e.g. the component specs. */
  children: { id: string; label: string }[];
}

const BASE: OutlineEntry[] = SECTIONS.map((s) => ({
  id: s.id,
  label: s.label,
  children: [],
}));

function readOutline(scope: HTMLElement): OutlineEntry[] {
  return SECTIONS.map((section) => {
    const el = scope.querySelector(`section#${section.id}`);
    const children = el
      ? Array.from(el.querySelectorAll<HTMLElement>('[id^="component-"]')).map(
          (node) => ({
            id: node.id,
            label: node.querySelector('h3')?.textContent?.trim() ?? node.id,
          }),
        )
      : [];

    return { id: section.id, label: section.label, children };
  });
}

function readAnchors(scope: HTMLElement) {
  return Array.from(
    scope.querySelectorAll<HTMLElement>('section[id], [id^="component-"]'),
  );
}

/**
 * The page's navigation model: what is on it, and where the reader is.
 *
 * Sections are known up front; component specs inside them are discovered from
 * the DOM. Dynamic section chunks can mount after first paint, so discovery
 * re-runs when nodes are added under the scope.
 */
export function usePageOutline(scopeRef: React.RefObject<HTMLElement | null>) {
  const [outline, setOutline] = useState<OutlineEntry[]>(BASE);
  const [activeId, setActiveId] = useState<string>(BASE[0].id);
  const anchorsRef = useRef<HTMLElement[]>([]);

  // Set while a click-driven smooth scroll is in flight, so the scroll
  // listener does not fight the destination on the way past.
  const isScrollingRef = useRef(false);

  // Deferred sections may not exist yet when SectionTabs / PageNav fire;
  // remember the request and scroll once the target mounts.
  const pendingScrollIdRef = useRef<string | null>(null);

  const scrollToElement = useCallback((id: string, el: HTMLElement) => {
    isScrollingRef.current = true;
    setActiveId(id);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });

    window.setTimeout(() => {
      isScrollingRef.current = false;
    }, 800);
  }, []);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const refresh = () => {
      setOutline(readOutline(scope));
      anchorsRef.current = readAnchors(scope);

      const pending = pendingScrollIdRef.current;
      if (!pending) return;
      const el = document.getElementById(pending);
      if (!el) return;
      pendingScrollIdRef.current = null;
      scrollToElement(pending, el);
    };

    refresh();

    // Ignore text-only churn (e.g. AnimatedNumber scramble ticks). Dynamic
    // section chunks add/remove Element nodes, which we still pick up.
    const observer = new MutationObserver((mutations) => {
      const affectsElements = mutations.some((mutation) => {
        if (mutation.type !== 'childList') return false;
        const nodes = [
          ...Array.from(mutation.addedNodes),
          ...Array.from(mutation.removedNodes),
        ];
        return nodes.some((node) => node.nodeType === Node.ELEMENT_NODE);
      });
      if (affectsElements) refresh();
    });
    observer.observe(scope, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [scopeRef, scrollToElement]);

  // Scroll spy. The scroll container is ContentArea's <main>, not this page's
  // wrapper, so walk up to it.
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const container = scope.closest('main') ?? scope;

    let frame: number | null = null;

    const measure = () => {
      frame = null;

      const containerRect = container.getBoundingClientRect();
      const threshold = containerRect.top + containerRect.height * 0.25;

      // Walk every anchor in document order and keep the last one whose top
      // has passed the threshold — sections and their component specs alike,
      // so the rail highlights the individual component you are reading.
      let current = BASE[0].id;
      for (const node of anchorsRef.current) {
        if (node.getBoundingClientRect().top <= threshold) current = node.id;
      }

      setActiveId(current);
    };

    // Reading getBoundingClientRect for every anchor forces layout, so do it
    // at most once a frame rather than once per scroll event.
    const handleScroll = () => {
      if (isScrollingRef.current || frame !== null) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    container.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [scopeRef]);

  const scrollTo = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        pendingScrollIdRef.current = null;
        scrollToElement(id, el);
        return;
      }
      pendingScrollIdRef.current = id;
      setActiveId(id);
    },
    [scrollToElement],
  );

  return { outline, activeId, scrollTo };
}
