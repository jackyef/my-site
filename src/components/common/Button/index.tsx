import { asLooseComponent } from '@/utils/polymorphic';
import { cn } from '@/utils/styles/classNames';

import type { LayoutStyle } from '../ComponentMeta';

import styles from './Button.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'icon';
  as?: React.ElementType;
  className?: string;
  style?: LayoutStyle;
  href?: string;
}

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
        styles.target,
        size !== 'md' && styles.small,
        size === 'icon' && styles.icon,
        className,
      )}
      {...rest}
    >
      <span className={cn(styles.face, styles[variant])}>{children}</span>
    </As>
  );
}
