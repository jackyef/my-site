import clsx from 'clsx';

import { cn } from '@/utils/styles/classNames';

export interface SegmentOption<T> {
  value: T;
  label?: string;
  icon?: React.ReactNode;
  title?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  className?: string;
  labelClassName?: string;
  size?: 'compact' | 'touch';
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  labelClassName,
  size = 'compact',
}: SegmentedControlProps<T>) {
  const selected = options.findIndex((option) => option.value === value);
  return (
    <div
      className={cn(
        'segment-track relative isolate grid grid-flow-col auto-cols-fr rounded-track p-[3px] overflow-hidden bg-surface-hover shadow-inset',
        className,
      )}
    >
      {selected >= 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] -z-10"
        >
          <span
            className="segment-pill block h-full rounded-nested bg-cap-face shadow-thumb"
            style={{
              width: 100 / options.length + '%',
              transform: `translateX(${selected * 100}%)`,
            }}
          />
        </span>
      )}
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          title={opt.title ?? opt.label}
          aria-label={opt.label ? `Switch to ${opt.label}` : opt.title}
          aria-pressed={value === opt.value}
          className={clsx(
            // Default to compact sizing consistently across input devices.
            // `pointer: coarse` previously added 22px on real iPhones, while
            // Chrome's narrow responsive viewport stayed at the base height.
            'flex items-center justify-center gap-1 py-[5px] font-semibold cursor-pointer border-none rounded-nested transition-colors duration-(--duration-feedback) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-focus-ring)',
            size === 'touch'
              ? 'min-h-target px-1 text-caption'
              : 'px-2 text-label tracking-normal',
            value === opt.value
              ? 'bg-transparent text-content-primary'
              : 'bg-transparent text-content-secondary',
          )}
        >
          {opt.icon}
          {opt.label && (
            <span className={cn('leading-0', labelClassName)}>{opt.label}</span>
          )}
        </button>
      ))}
    </div>
  );
}
