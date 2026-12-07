import dynamic from 'next/dynamic';
import { GetStaticProps } from 'next/types';

import { WritingItem } from '@/blog/types';
import { getPosts } from '@/blog/getPosts';
import { getFeaturedWritings } from '@/blog/featured';
import { mergeWritings } from '@/blog/writings';
import { PostRow } from '@/components/Blog/PostRow';
import { TextLink } from '@/components/common/TextLink';
import { DeferredMount } from '@/components/common/DeferredMount';
import { HeroSection } from '@/components/home/HeroSection';
import type { BlogStats } from '@/components/home/WidgetGrid';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';

const WidgetGrid = dynamic(
  () => import('@/components/home/WidgetGrid').then((m) => m.WidgetGrid),
  {
    loading: () => (
      <div
        className="widget-grid h-48 rounded-lg bg-(--color-bg-hover) animate-skeleton"
        aria-hidden="true"
      />
    ),
  },
);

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
          <div className="flex items-baseline justify-between mb-3">
            <p className="eyebrow">Featured writings</p>
            <TextLink standalone className="text-[13px]" href="/blog">
              All writings →
            </TextLink>
          </div>

          <div>
            {featuredWritings.map((item) => (
              <PostRow key={item.link} item={item} />
            ))}
          </div>
        </div>

        <DeferredMount
          fallback={
            <div
              className="widget-grid h-48 rounded-lg bg-(--color-bg-hover) animate-skeleton"
              aria-hidden="true"
            />
          }
        >
          <WidgetGrid blogStats={blogStats} />
        </DeferredMount>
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
