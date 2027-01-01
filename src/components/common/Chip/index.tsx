import { cn } from '@/utils/styles/classNames';

interface ChipProps {
  children: React.ReactNode;
  variant?: 'default' | 'highlight' | 'muted';
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const variantMap = {
  default: 'bg-(--color-surface-raised) text-(--color-content-secondary)',
  highlight: 'bg-(--color-accent-subtle) text-(--color-accent-text)',
  muted: 'bg-surface-hover text-content-secondary',
};

const sizeMap = {
  xs: 'text-xs px-2 py-1',
  sm: 'text-xs px-2.5 py-1',
  md: 'text-sm px-3 py-1.5',
};

export function Chip({
  children,
  variant = 'default',
  size = 'sm',
  className,
}: ChipProps) {
  return (
    <span
      className={cn(
        'chip inline-block rounded-full font-action font-semibold leading-none',
        variantMap[variant],
        sizeMap[size],
        className,
      )}
    >
      {children}
    </span>
  );
}
