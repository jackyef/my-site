import * as Tooltip from '@radix-ui/react-tooltip';

import { LinkPreview } from '@/components/LinkPreview';
import { QueryProvider } from '@/components/QueryProvider';

import { cn } from '@/utils/styles/classNames';

import { useAnchorClassName } from './hooks/useAnchorClassName';

interface Props extends React.HTMLProps<HTMLAnchorElement> {
  href: string;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => void;
  children?: React.ReactNode;
  isNotFancy?: boolean;
}

/** Isolated so Radix Tooltip + LinkPreview stay out of the default link path. */
export const ExternalLinkWithPreview: React.FC<Props> = ({
  href,
  className,
  onClick,
  children,
  isNotFancy = false,
}) => {
  const baseClass = useAnchorClassName();

  return (
    <QueryProvider>
      <Tooltip.Provider delayDuration={300} skipDelayDuration={200}>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <a
              className={cn({ [baseClass]: !isNotFancy }, className)}
              href={href}
              onClick={onClick}
              target="_blank"
              rel="noreferrer"
            >
              {children}
            </a>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content>
              <LinkPreview href={href} />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
    </QueryProvider>
  );
};
