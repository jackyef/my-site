import { asLooseComponent } from '@/utils/polymorphic';
import { cn } from '@/utils/styles/classNames';

import type { LayoutStyle } from '../component-meta';

interface SurfaceProps extends React.HTMLAttributes<HTMLElement> {
  elevation?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'sm' | 'md' | 'lg' | 'xl';
  border?: boolean;
  as?: React.ElementType;
  style?: LayoutStyle;
  className?: string;
  children: React.ReactNode;
  /**
   * React 19 hands `ref` to function components as an ordinary prop, so this
   * only needs declaring for the type-checker. Radix's `asChild` relies on it
   * to reach the underlying node.
   */
  ref?: React.Ref<HTMLElement>;
}

const elevationMap = {
  none: '',
  sm: 'shadow-(--shadow-sm)',
  md: 'shadow-(--shadow-md)',
  lg: 'shadow-(--shadow-lg)',
};

const roundedMap = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
};

export function Surface({
  elevation = 'sm',
  rounded = 'lg',
  border = true,
  as = 'div',
  className,
  children,
  ...rest
}: SurfaceProps) {
  const As = asLooseComponent(as);

  return (
    <As
      className={cn(
        'bg-(--color-bg-panel)',
        elevationMap[elevation],
        roundedMap[rounded],
        border && 'border border-(--color-border)',
        className,
      )}
      {...rest}
    >
      {children}
    </As>
  );
}
