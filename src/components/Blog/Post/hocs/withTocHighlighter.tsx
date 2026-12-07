import { type JSX, useEffect, useRef } from 'react';

const getTargetSlug = (element: Element) => {
  const headingElement = element.querySelector(`[id]`);
  if (!headingElement) return '';
  return headingElement.getAttribute('id');
};

/**
 * Marks the heading that sits in the top band of the scrollport as active for
 * the TOC. Uses IntersectionObserver instead of motion viewport callbacks so
 * every h2/h3 wrapper does not pull `motion/react` into the post path.
 */
export function withTocHighlighter<Props extends JSX.IntrinsicAttributes>(
  Component: (props: Props) => JSX.Element,
) {
  return (props: Props) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const node = ref.current;
      if (!node) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          const slug = getTargetSlug(entry.target);
          if (slug) {
            window.dispatchEvent(
              new CustomEvent('blog:heading-active', { detail: { slug } }),
            );
          }
        },
        {
          // Trigger when a heading enters the top ~15% of the viewport.
          rootMargin: '-5% 0% -80% 0%',
          threshold: 0,
        },
      );

      observer.observe(node);
      return () => observer.disconnect();
    }, []);

    return (
      <div ref={ref}>
        <Component {...props} />
      </div>
    );
  };
}
