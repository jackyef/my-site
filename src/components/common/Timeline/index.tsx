import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from 'lucide-react';
import { useRef, type ReactNode } from 'react';

import { Button } from '@/components/common/Button';

import styles from './Timeline.module.css';

type Period = {
  from: Date;
  to: Date;
  label: string;
  shortLabel?: string;
  period: string;
};
type TimelineProps = {
  id: string;
  items: readonly Period[];
  selected: number;
  onSelect: (index: number) => void;
};

const periodNumber = (index: number) => String(index + 1).padStart(2, '0');
const day = 86400000;

// Inclusive dates. Keep brief periods to scale and provide full-size step controls.
export function Timeline({ id, items, selected, onSelect }: TimelineProps) {
  const bars = useRef<(HTMLButtonElement | null)[]>([]);
  const current = items[selected];
  if (!current) return null;
  const start = items[0].from.getTime();
  const end = items[items.length - 1].to.getTime() + day;
  const percent = (time: number) => (100 * (time - start)) / (end - start);
  const ticks = [];
  for (
    let year = items[0].from.getUTCFullYear() + 1;
    year <= items[items.length - 1].to.getUTCFullYear();
    year++
  ) {
    const left = percent(Date.UTC(year, 0, 1));
    if (left > 10 && left < 90) ticks.push({ year, left });
  }
  const step = Math.max(1, Math.ceil(ticks.length / 6));
  return (
    <div role="group" aria-label="Timeline" className={styles.timeline}>
      <div className={styles.summary}>
        <Button
          size="icon"
          variant="secondary"
          aria-label="Previous period"
          disabled={selected === 0}
          onClick={() => onSelect(selected - 1)}
        >
          <ChevronLeftIcon aria-hidden />
        </Button>
        <div aria-live="polite" aria-atomic="true">
          <strong>
            {current.shortLabel ? (
              <>
                <span className={styles.full}>{current.label}</span>
                <span className={styles.short}>{current.shortLabel}</span>
              </>
            ) : (
              current.label
            )}
          </strong>
          <span>{current.period}</span>
        </div>
        <Button
          size="icon"
          variant="secondary"
          aria-label="Next period"
          disabled={selected === items.length - 1}
          onClick={() => onSelect(selected + 1)}
        >
          <ChevronRightIcon aria-hidden />
        </Button>
      </div>
      <div className={styles.well}>
        <div className={styles.track}>
          {items.map((item, index) => {
            const left = percent(item.from.getTime());
            const width = percent(item.to.getTime() + day) - left;
            const label = item.label + ' · ' + item.period;
            return (
              <button
                type="button"
                key={index}
                id={id + '-bar-' + index}
                ref={(node) => {
                  bars.current[index] = node;
                }}
                aria-label={label}
                title={label}
                tabIndex={selected === index ? 0 : -1}
                aria-pressed={index === selected}
                className={styles.bar}
                style={{ left: left + '%', width: width + '%' }}
                onClick={() => onSelect(index)}
                onKeyDown={(event) => {
                  const next = (
                    {
                      ArrowLeft: index - 1,
                      ArrowRight: index + 1,
                      Home: 0,
                      End: items.length - 1,
                    } as Record<string, number>
                  )[event.key];
                  if (next === undefined) return;
                  event.preventDefault();
                  if (bars.current[next]) {
                    bars.current[next].focus({ preventScroll: true });
                    onSelect(next);
                  }
                }}
              >
                <span>{periodNumber(index)}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className={styles.axis} aria-hidden>
        <span>{items[0].from.getUTCFullYear()}</span>
        {ticks
          .filter((_, i) => i % step === step - 1)
          .map(({ year, left }) => (
            <span key={year} style={{ left: left + '%' }}>
              {year}
            </span>
          ))}
        <span>{items[items.length - 1].to.getUTCFullYear()}</span>
      </div>
    </div>
  );
}

export function TimelineRow({
  index,
  selected,
  onSelect,
  title,
  period,
  organization,
  children,
}: {
  index: number;
  selected: boolean;
  onSelect: () => void;
  title: string;
  period: string;
  organization: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div role="listitem" className={styles.row} data-selected={selected}>
      <button
        type="button"
        aria-expanded={children ? selected : undefined}
        aria-pressed={children ? undefined : selected}
        onClick={onSelect}
      >
        <span className={styles.key}>{periodNumber(index)}</span>
        <span className={styles.title}>{title}</span>
        <span className={styles.period}>{period}</span>
        {children && <ChevronDownIcon aria-hidden size={18} />}
      </button>
      <div className={styles.org}>{organization}</div>
      {selected && children && <div className={styles.detail}>{children}</div>}
    </div>
  );
}
