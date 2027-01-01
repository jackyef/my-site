import { Flipped } from 'react-flip-toolkit';

import { PostMeta } from '@/blog/types';
import { Heading } from '@/components/common/Heading';
import { Chip } from '@/components/common/Chip';
import { InternalLink } from '@/components/Typography/InternalLink';
import { formatPostDate } from '@/lib/datetime';

interface Props {
  link: string;
  meta: Exclude<PostMeta, 'ogImage'>;
}

export const PostHeader = ({ meta, link }: Props) => {
  const isBlogPost = link.startsWith('/posts/');

  return (
    <header className="article-heading mb-8">
      {isBlogPost && (
        <Flipped flipId={`${meta.title}-meta`} spring="noWobble" stagger>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="eyebrow">{formatPostDate(meta.date, true)}</span>
            <span className="text-(--color-content-decorative) text-[11px]">
              &middot;
            </span>
            <span className="text-[12px] text-(--color-content-tertiary) font-medium">
              {meta.readingTime}
            </span>
          </div>
        </Flipped>
      )}

      <Flipped flipId={meta.title} spring="noWobble" translate>
        {(flippedProps: any) => (
          <Heading
            data-post-title={link}
            className="w-fit"
            level={1}
            {...flippedProps}
          >
            {meta.title}
          </Heading>
        )}
      </Flipped>

      {isBlogPost && meta.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {/* The chip is the visual, the link inside it is the target — so the
              link takes the touch padding and the chip absorbs it with
              negative margin, keeping the pill the size it looks. */}
          {meta.tags.map((tag) => (
            <Chip key={tag} size="xs" variant="highlight">
              <InternalLink
                className="inline-block hover:underline"
                href={`/blog?tags=${tag}`}
                isNotFancy
              >
                {tag}
              </InternalLink>
            </Chip>
          ))}
        </div>
      )}
    </header>
  );
};
