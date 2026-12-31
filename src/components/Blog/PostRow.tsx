import Link from 'next/link';
import { ArrowUpRightIcon } from 'lucide-react';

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
    <div className="flex flex-col items-start gap-1">
      <span
        data-post-title={isExternal ? undefined : link}
        className="w-fit max-w-full min-w-0 text-[15px] font-medium leading-snug text-pretty [overflow-wrap:anywhere] text-(--color-ink) transition-colors duration-150 group-hover:text-(--color-accent-text) group-focus-visible:text-(--color-accent-text)"
      >
        {title}
        {isExternal && (
          <>
            {'\u00a0'}
            <ArrowUpRightIcon
              size={14}
              className="inline align-[-1px] text-(--color-ink-3)"
              aria-hidden="true"
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        )}
      </span>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-[12px] tabular-nums text-(--color-ink-3)">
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
    'block -mx-3 px-3 py-3 rounded-lg no-underline group transition-colors duration-150 ease-out hover:bg-(--color-bg-hover) focus-visible:bg-(--color-bg-hover) active:bg-(--color-bg-active)';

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
    </Link>
  );
}
