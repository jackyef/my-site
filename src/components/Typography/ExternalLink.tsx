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
 */
function ExternalLinkWithLazyPreview(
  props: Omit<Props, 'shouldShowPreviewOnHover'>,
) {
  const fallbackRef = useRef<HTMLAnchorElement>(null);
  const previewRootRef = useRef<HTMLSpanElement>(null);
  const [Preview, setPreview] = useState<PreviewComponent | null>(null);
  const restoreFocusRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    import('./ExternalLinkWithPreview').then((m) => {
      if (cancelled) return;
      restoreFocusRef.current = document.activeElement === fallbackRef.current;
      setPreview(() => m.ExternalLinkWithPreview);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useLayoutEffect(() => {
    if (!Preview || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    previewRootRef.current?.querySelector('a')?.focus();
  }, [Preview]);

  if (!Preview) {
    return <PlainExternalAnchor ref={fallbackRef} {...props} />;
  }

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
