import dynamic from 'next/dynamic';

import { cn } from '@/utils/styles/classNames';

import { useAnchorClassName } from './hooks/useAnchorClassName';

const ExternalLinkWithPreview = dynamic(
  () =>
    import('./ExternalLinkWithPreview').then((m) => m.ExternalLinkWithPreview),
  { ssr: false },
);

interface Props extends React.HTMLProps<HTMLAnchorElement> {
  href: string;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => void;
  children?: React.ReactNode;
  shouldShowPreviewOnHover?: boolean;

  isNotFancy?: boolean; // Disables the box-shadow highlight effect on hover/focus
}

export const ExternalLink: React.FC<Props> = ({
  href,
  className,
  onClick,
  children,
  shouldShowPreviewOnHover = false,
  isNotFancy = false,
}) => {
  const baseClass = useAnchorClassName();

  if (shouldShowPreviewOnHover) {
    return (
      <ExternalLinkWithPreview
        href={href}
        className={className}
        onClick={onClick}
        isNotFancy={isNotFancy}
      >
        {children}
      </ExternalLinkWithPreview>
    );
  }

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
};
