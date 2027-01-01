import { SearchIcon, XIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { GetStaticProps } from 'next/types';

import { WritingItem } from '@/blog/types';
import { getPosts } from '@/blog/getPosts';
import { mergeWritings } from '@/blog/writings';
import { PostRow } from '@/components/Blog/PostRow';
import { PageHeader } from '@/components/common/PageHeader';
import { TextLink } from '@/components/common/TextLink';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';

// A return trip to a filtered list needs the same rows before scroll restoration.
const searches = new Map<string, string>();

type Props = {
  writings: WritingItem[];
};

export default function BlogPage({ writings }: Props) {
  const router = useRouter();
  const tags = router.query.tags ? String(router.query.tags).split(',') : [];

  const [query, setQuery] = useState(() =>
    typeof window === 'undefined'
      ? ''
      : (searches.get(history.state?.key) ?? ''),
  );
  const updateQuery = (value: string) => {
    setQuery(value);
    const key = history.state?.key;
    if (!key) return;
    if (value) searches.set(key, value);
    else searches.delete(key);
  };
  const input = useRef<HTMLInputElement>(null);
  const search = query.trim().toLowerCase();
  const filteredWritings = writings.filter((item) => {
    if (tags.length && !tags.some((tag) => item.tags.includes(tag)))
      return false;
    return (
      !search ||
      [item.title, ...item.tags, item.publication].some((value) =>
        value?.toLowerCase().includes(search),
      )
    );
  });

  const title =
    tags.length > 0 ? (
      <>
        Posts tagged{' '}
        <em className="[overflow-wrap:anywhere]">{tags.join(', ')}</em>
      </>
    ) : (
      <>
        All <em>writings.</em>
      </>
    );

  return (
    <>
      <PageMetaTags title="Blog" />

      <div className="page-pad">
        <PageHeader eyebrow="Writing" title={title} titleSpacing="mb-5" />

        {tags.length > 0 && (
          <div className="mb-4">
            <TextLink standalone href="/blog">
              ← Clear filter
            </TextLink>
          </div>
        )}

        <div
          role="search"
          className="flex items-center gap-3 rounded-capsule shadow-inset bg-surface-sidebar pl-5 pr-1 py-1 focus-within:outline-2 focus-within:outline-(--color-focus-ring) mb-3"
        >
          <SearchIcon
            size={17}
            aria-hidden="true"
            className="shrink-0 text-(--color-content-tertiary)"
          />
          <input
            ref={input}
            type="search"
            aria-label="Search writings by title, tag, or publication"
            placeholder="Search titles, tags, publications"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            className="min-w-0 flex-1 h-11 bg-transparent text-base md:text-sm placeholder:text-(--color-content-tertiary) focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              className="grid size-11 place-items-center rounded-xl text-(--color-content-tertiary) hover:text-(--color-content-primary) cursor-pointer"
              onClick={() => {
                updateQuery('');
                input.current?.focus();
              }}
            >
              <XIcon size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <p
          role="status"
          className="text-[13px] text-(--color-content-tertiary) tabular-nums py-2 border-b border-(--color-border)"
        >
          {filteredWritings.length
            ? filteredWritings.length === 1
              ? '1 post'
              : filteredWritings.length + ' posts'
            : search
              ? 'No matches. Try another title or tag, or clear the search.'
              : 'No posts with these tags. Clear the tag filter to see all writings.'}
        </p>
        <div>
          {filteredWritings.map((item) => (
            <PostRow key={item.link} item={item} />
          ))}
        </div>
      </div>
    </>
  );
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const posts = await getPosts({ limit: 0, onlyPreview: true });

  return {
    props: {
      writings: mergeWritings(posts),
    },
  };
};
