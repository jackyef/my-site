import { useEffect, useState, type ComponentType } from 'react';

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

function PlainExternalAnchor({
  href,
  className,
  onClick,
  children,
  isNotFancy = false,
}: Omit<Props, 'shouldShowPreviewOnHover'>) {
  const baseClass = useAnchorClassName();

  return (
    <a
      className={cn('not-prose', { [baseClass]: !isNotFancy }, className)}
      href={href}
      onClick={onClick}
      target="_blank"
      rel="noreferrer noopener"
    >
      {children}
    </a>
  );
}

type PreviewComponent = ComponentType<Omit<Props, 'shouldShowPreviewOnHover'>>;

/**
 * Keep the anchor visible immediately; only the Radix tooltip + preview
 * enhancement waits on the dynamic chunk.
 */
function ExternalLinkWithLazyPreview(
  props: Omit<Props, 'shouldShowPreviewOnHover'>,
) {
  const [Preview, setPreview] = useState<PreviewComponent | null>(null);

  useEffect(() => {
    let cancelled = false;
    import('./ExternalLinkWithPreview').then((m) => {
      if (!cancelled) setPreview(() => m.ExternalLinkWithPreview);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!Preview) {
    return <PlainExternalAnchor {...props} />;
  }

  return <Preview {...props} />;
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
