import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
} from 'react';

import { cn } from '@/utils/styles/classNames';

import { useAnchorClassName } from './hooks/useAnchorClassName';

interface Props extends React.HTMLProps<HTMLAnchorElement> {
  href: string;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => void;
  children?: React.ReactNode;
  shouldShowPreviewOnHover?: boolean;

  isNotFancy?: boolean; // Disables the box-shadow highlight effect on hover/focus
}

const PlainExternalAnchor = forwardRef<
  HTMLAnchorElement,
  Omit<Props, 'shouldShowPreviewOnHover'>
>(function PlainExternalAnchor(
  { href, className, onClick, children, isNotFancy = false },
  ref,
) {
  const baseClass = useAnchorClassName();

  return (
    <a
      ref={ref}
      className={cn('not-prose', { [baseClass]: !isNotFancy }, className)}
      href={href}
      onClick={onClick}
      target="_blank"
      rel="noreferrer noopener"
    >
      {children}
    </a>
  );
});

type PreviewComponent = ComponentType<Omit<Props, 'shouldShowPreviewOnHover'>>;

/**
 * Keep the anchor visible immediately; only the Radix tooltip + preview
 * enhancement waits on the dynamic chunk.
 *
 * Focus handoff is a two-commit dance: still render the fallback when the
 * chunk arrives, capture whether it owns focus in layout, then swap and
 * restore onto the preview only if it did.
 */
function ExternalLinkWithLazyPreview(
  props: Omit<Props, 'shouldShowPreviewOnHover'>,
) {
  const fallbackRef = useRef<HTMLAnchorElement>(null);
  const previewRootRef = useRef<HTMLSpanElement>(null);
  const PreviewRef = useRef<PreviewComponent | null>(null);
  const [ready, setReady] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const shouldRestoreRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    import('./ExternalLinkWithPreview').then((m) => {
      if (cancelled) return;
      PreviewRef.current = m.ExternalLinkWithPreview;
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Chunk loaded, fallback still mounted — capture focus ownership here.
  useLayoutEffect(() => {
    if (!ready || showPreview) return;
    shouldRestoreRef.current = document.activeElement === fallbackRef.current;
    setShowPreview(true);
  }, [ready, showPreview]);

  // Preview mounted — restore only if the fallback still owned focus.
  useLayoutEffect(() => {
    if (!showPreview || !shouldRestoreRef.current) return;
    shouldRestoreRef.current = false;
    previewRootRef.current?.querySelector('a')?.focus();
  }, [showPreview]);

  if (!showPreview || !PreviewRef.current) {
    return <PlainExternalAnchor ref={fallbackRef} {...props} />;
  }

  const Preview = PreviewRef.current;
  return (
    <span ref={previewRootRef} className="contents">
      <Preview {...props} />
    </span>
  );
}

export const ExternalLink: React.FC<Props> = ({
  href,
  className,
  onClick,
  children,
  shouldShowPreviewOnHover = false,
  isNotFancy = false,
}) => {
  if (shouldShowPreviewOnHover) {
    return (
      <ExternalLinkWithLazyPreview
        href={href}
        className={className}
        onClick={onClick}
        isNotFancy={isNotFancy}
      >
        {children}
      </ExternalLinkWithLazyPreview>
    );
  }

  return (
    <PlainExternalAnchor
      href={href}
      className={className}
      onClick={onClick}
      isNotFancy={isNotFancy}
    >
      {children}
    </PlainExternalAnchor>
  );
};
