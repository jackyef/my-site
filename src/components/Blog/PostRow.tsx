import Link from 'next/link';
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';

import { WritingItem } from '@/blog/types';
import { Chip } from '@/components/common/Chip';
import { formatPostDate } from '@/lib/datetime';

interface PostRowProps {
  item: WritingItem;
}

export function PostRow({ item }: PostRowProps) {
  const {
    link,
    title,
    tags,
    date,
    readingTime,
    isExternal,
    publication,
    isLatest,
  } = item;
  const firstTag = tags[0];

  const content = (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <span
        data-post-title={isExternal ? undefined : link}
        className="w-fit max-w-full min-w-0 text-xl font-bold leading-snug text-pretty [overflow-wrap:anywhere] text-(--color-content-primary) transition-colors duration-150 group-hover:text-(--color-accent-text) group-focus-visible:text-(--color-accent-text)"
      >
        {title}
        {isExternal && (
          <>
            {'\u00a0'}
            <ArrowUpRightIcon
              size={14}
              className="inline align-[-1px] text-(--color-content-tertiary)"
              aria-hidden="true"
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        )}
      </span>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-sm tabular-nums text-content-tertiary">
          {formatPostDate(date)} · {readingTime}
        </span>
        {isLatest && (
          <Chip variant="highlight" size="xs">
            latest
          </Chip>
        )}
        {(publication || firstTag) && (
          <Chip variant="muted" size="xs">
            {publication || firstTag}
          </Chip>
        )}
      </div>
    </div>
  );

  const className =
    'writing-row flex items-center justify-between gap-3 -mx-3 px-3 py-4 rounded-xl no-underline group transition-colors duration-150 ease-out hover:bg-(--color-surface-hover) focus-visible:bg-(--color-surface-hover) active:bg-(--color-surface-selected)';

  if (isExternal) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={link} className={className}>
      {content}
      <span className="writing-arrow" aria-hidden>
        <ArrowRightIcon size={17} />
      </span>
    </Link>
  );
}
