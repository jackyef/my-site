import { useLayoutEffect, useRef, useState } from 'react';

import { Chip } from '@/components/common/Chip';
import { PageHeader } from '@/components/common/PageHeader';
import { Timeline, TimelineRow } from '@/components/common/Timeline';
import { timelineEvents } from '@/components/about/careerEvents';
import { TODAY, getTimeDifference } from '@/lib/datetime';

const ORG_URLS: Record<string, string> = {
  'Sticker Mule': 'https://www.stickermule.com',
  Tokopedia: 'https://www.tokopedia.com',
};

const month = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const items = [...timelineEvents].reverse().map((item) => {
  const current = item.to >= TODAY;
  const from = month.format(item.from);
  const to = current ? 'Present' : month.format(item.to);
  const org = ORG_URLS[item.description];
  return {
    ...item,
    org,
    current,
    label: org ? item.description + ' · ' + item.title : item.title,
    shortLabel: org ? item.description : item.shortLabel,
    period: from === to ? from : from + ' – ' + to,
    duration: getTimeDifference(item.from, item.to),
  };
});

export function CareerView() {
  const [selected, setSelected] = useState(items.length - 1);
  const stickyRef = useRef<HTMLDivElement>(null);
  const jump = useRef(false);
  const list = useRef<HTMLDivElement>(null);

  // Measure after the previous role has collapsed so changing direction
  // never scrolls to the former position of the selected row.
  function reveal(index: number) {
    const chart = stickyRef.current;
    const main = chart?.closest('main');
    const row = list.current?.children[items.length - 1 - index];
    if (!chart || !main || !row) return;
    const top =
      main.getBoundingClientRect().top +
      parseFloat(getComputedStyle(chart).top) +
      chart.offsetHeight +
      8;
    main.scrollBy({
      top: row.getBoundingClientRect().top - top,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  useLayoutEffect(() => {
    if (jump.current) reveal(selected);
    jump.current = false;
  }, [selected]);

  return (
    <div className="page-pad">
      <PageHeader
        level={2}
        eyebrow="Career"
        title={
          <>
            Work <em>history.</em>
          </>
        }
      />
      <div
        ref={stickyRef}
        className="career-chart sticky z-5 bg-surface-page py-3"
      >
        <Timeline
          id="career"
          items={items}
          selected={selected}
          onSelect={(index) => {
            if (index === selected) return reveal(index);
            jump.current = true;
            setSelected(index);
          }}
        />
      </div>
      <div ref={list} className="flex flex-col gap-2 mt-2" role="list">
        {items
          .map((item, index) => (
            <TimelineRow
              key={item.from.getTime()}
              index={index}
              title={item.title}
              period={item.period + ' · ' + item.duration}
              selected={selected === index}
              onSelect={() => {
                if (index === selected) return;
                jump.current = true;
                setSelected(index);
              }}
              organization={
                <>
                  {item.org ? (
                    <a
                      href={item.org}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.description} ↗
                    </a>
                  ) : (
                    item.description
                  )}
                  {item.current && (
                    <Chip variant="highlight" size="xs">
                      Current
                    </Chip>
                  )}
                </>
              }
            >
              {item.details && (
                <div
                  data-testid="career-details"
                  className="max-w-[66ch] text-base leading-relaxed text-content-secondary"
                >
                  {item.details}
                </div>
              )}
            </TimelineRow>
          ))
          .reverse()}
      </div>
    </div>
  );
}
