import { asLooseComponent } from '@/utils/polymorphic';
import { cn } from '@/utils/styles/classNames';

import type { LayoutStyle } from '../component-meta';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  as?: React.ElementType;
  style?: LayoutStyle;
  className?: string;
  href?: string;
}

const variantMap = {
  primary:
    'bg-(--color-accent) text-(--color-on-accent) no-underline hover:[filter:brightness(1.1)] hover:-translate-y-px',
  secondary:
    'bg-transparent text-(--color-ink-2) font-medium border-[1.5px] border-(--color-border-hi) no-underline hover:border-(--color-accent) hover:text-(--color-accent-text)',
  ghost:
    'bg-transparent text-(--color-ink-3) font-medium no-underline hover:bg-(--color-bg-hover) hover:text-(--color-ink-2)',
};

const sizeMap = {
  sm: 'px-3 py-[6px] text-[13px]',
  md: 'px-5 py-[9px] text-[14px]',
  lg: 'min-h-12 px-5 py-[9px] text-[14px] shadow-(--shadow-sm)',
};

export function Button({
  variant = 'primary',
  size = 'md',
  as = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const As = asLooseComponent(as);

  return (
    <As
      className={cn(
        'inline-flex items-center justify-center gap-2 min-h-11 min-w-11 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 rounded-full transition-[filter,transform,background,border-color,color] duration-[180ms]',
        variantMap[variant],
        sizeMap[size],
        className,
      )}
      {...rest}
    >
      {children}
    </As>
  );
}
