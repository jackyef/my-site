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
        'relative isolate grid grid-flow-col auto-cols-fr rounded-[10px] p-[3px] overflow-hidden bg-(--color-bg) shadow-(--shadow-inset)',
        className,
      )}
    >
      {selected >= 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] -z-10"
        >
          <span
            className="segment-pill block h-full rounded-[7px] bg-(--color-bg-panel) shadow-(--shadow-thumb)"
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
          className={cn(
            // Keep the control compact and consistent across input devices.
            // `pointer: coarse` previously added 22px on real iPhones, while
            // Chrome's narrow responsive viewport stayed at the base height.
            'flex items-center justify-center gap-1 px-[9px] py-[5px] font-medium cursor-pointer border-none font-[inherit] rounded-[7px] transition-colors duration-[130ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-focus-ring)',
            size === 'touch' ? 'min-h-11 min-w-11 text-[13px]' : 'text-[11px]',
            value === opt.value
              ? 'bg-transparent text-(--color-accent-text)'
              : // ink-3, not ink-4: the unselected segments are the ones you
                // have to read to know what you would be switching to, and
                // ink-4 is the decorative tier at roughly 2.5:1.
                'bg-transparent text-(--color-ink-3)',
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
