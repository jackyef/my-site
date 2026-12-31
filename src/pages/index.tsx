import { GetStaticProps } from 'next/types';

import { WritingItem } from '@/blog/types';
import { getPosts } from '@/blog/getPosts';
import { getFeaturedWritings } from '@/blog/featured';
import { mergeWritings } from '@/blog/writings';
import { PostRow } from '@/components/Blog/PostRow';
import { TextLink } from '@/components/common/TextLink';
import { SelectedProjects } from '@/components/home/SelectedProjects';
import { HeroSection } from '@/components/home/HeroSection';
import { BlogStats, WidgetGrid } from '@/components/home/WidgetGrid';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';

type Props = {
  featuredWritings: WritingItem[];
  blogStats: BlogStats;
};

export default function Home({ featuredWritings, blogStats }: Props) {
  return (
    <>
      <PageMetaTags />

      <div className="flex-1">
        <HeroSection />

        {/* Featured writings */}
        <div className="latest-pad">
          <div className="flex items-center justify-between gap-2 border-b border-(--color-border) pb-1">
            <h2 className="eyebrow">Featured writings</h2>
            <TextLink
              standalone
              className="inline-flex items-center min-h-11 text-[13px] whitespace-nowrap"
              href="/blog"
            >
              All writings →
            </TextLink>
          </div>

          <div>
            {featuredWritings.map((item) => (
              <PostRow key={item.link} item={item} />
            ))}
          </div>
        </div>

        <SelectedProjects />
        <WidgetGrid blogStats={blogStats} />
      </div>
    </>
  );
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const allPosts = await getPosts({ onlyPreview: true });
  const allWritings = mergeWritings(allPosts);

  return {
    props: {
      featuredWritings: getFeaturedWritings(allWritings),
      blogStats: {
        postCount: allWritings.length,
      },
    },
  };
};
