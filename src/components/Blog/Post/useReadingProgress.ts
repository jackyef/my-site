import { useEffect, useRef, useState, type RefObject } from 'react';

export function useReadingProgress(
  link: string,
  prose: RefObject<HTMLDivElement | null>,
) {
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState(0);
  const end = useRef(0);

  useEffect(() => {
    const body = prose.current;
    const pane = document.getElementById('main-content');
    if (!pane || !body) return;
    const key = 'reading-position:' + link;
    try {
      const previous = Number(localStorage.getItem(key));
      if (!location.hash && !pane.scrollTop && previous > 0 && previous < 1)
        setSaved(previous);
    } catch {
      /* Storage is optional. */
    }

    let pending: number | undefined;
    let timer: number;
    const save = () => {
      if (pending === undefined) return;
      try {
        if (pending >= 0.98) localStorage.removeItem(key);
        else localStorage.setItem(key, String(pending));
      } catch {
        /* Private browsing can disable storage. */
      }
      pending = undefined;
    };
    const update = () => {
      const fraction =
        end.current > 0
          ? Math.min(1, Math.max(0, pane.scrollTop / end.current))
          : 0;
      setProgress(Math.round(fraction * 100));
      return fraction;
    };
    const measure = () => {
      end.current =
        body.getBoundingClientRect().bottom -
        pane.getBoundingClientRect().top +
        pane.scrollTop -
        pane.clientHeight;
      update();
    };
    const onScroll = () => {
      const fraction = update();
      if (pane.scrollTop > 60) setSaved(0);
      if (fraction < 0.03) return;
      pending = fraction;
      clearTimeout(timer);
      timer = window.setTimeout(save, 250);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    observer.observe(pane);
    measure();
    pane.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      observer.disconnect();
      pane.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
      clearTimeout(timer);
      save();
    };
  }, [link, prose]);

  function resume() {
    document
      .getElementById('main-content')
      ?.scrollTo({ top: saved * end.current, behavior: 'instant' });
    setSaved(0);
    prose.current?.focus({ preventScroll: true });
  }
  return { progress, saved, resume };
}
