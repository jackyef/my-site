import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CalendarDaysIcon,
  MessageCircleIcon,
  PenLineIcon,
  RocketIcon,
} from 'lucide-react';
import type { GetStaticProps } from 'next/types';

import type { WritingItem } from '@/blog/types';
import { getPosts } from '@/blog/getPosts';
import { getFeaturedWritings } from '@/blog/featured';
import { mergeWritings } from '@/blog/writings';
import { BioView } from '@/components/about/BioView';
import { DeferredMount } from '@/components/common/DeferredMount';
import { SectionTabs, Tab } from '@/components/layout/SectionTabs';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';

const CareerView = dynamic(
  () => import('@/components/about/CareerView').then((m) => m.CareerView),
  {
    loading: () => <SectionPlaceholder />,
  },
);

const ProjectsView = dynamic(
  () => import('@/components/about/ProjectsView').then((m) => m.ProjectsView),
  {
    loading: () => <SectionPlaceholder />,
  },
);

const WritingView = dynamic(
  () => import('@/components/about/WritingView').then((m) => m.WritingView),
  {
    loading: () => <SectionPlaceholder />,
  },
);

function SectionPlaceholder() {
  return (
    <div className="page-pad min-h-[40vh]" aria-hidden="true">
      <div className="h-4 w-24 rounded bg-(--color-bg-hover) animate-skeleton mb-4" />
      <div className="h-10 w-2/3 max-w-md rounded bg-(--color-bg-hover) animate-skeleton mb-6" />
      <div className="space-y-3">
        <div className="h-3 w-full max-w-xl rounded bg-(--color-bg-hover) animate-skeleton" />
        <div className="h-3 w-5/6 max-w-lg rounded bg-(--color-bg-hover) animate-skeleton" />
        <div className="h-3 w-4/6 max-w-md rounded bg-(--color-bg-hover) animate-skeleton" />
      </div>
    </div>
  );
}

const TABS: Tab[] = [
  {
    id: 'bio',
    label: 'Bio',
    icon: <MessageCircleIcon size={14} aria-hidden="true" />,
  },
  {
    id: 'career',
    label: 'Career',
    icon: <CalendarDaysIcon size={14} aria-hidden="true" />,
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: <RocketIcon size={14} aria-hidden="true" />,
  },
  {
    id: 'writings',
    label: 'Writing',
    icon: <PenLineIcon size={14} aria-hidden="true" />,
  },
];

type Props = {
  featuredWritings: WritingItem[];
};

export default function About({ featuredWritings }: Props) {
  const [activeTab, setActiveTab] = useState('bio');
  const scrollRef = useRef<HTMLDivElement>(null);
  const isScrollingRef = useRef(false);

  const handleTabClick = useCallback((id: string) => {
    const section = document.getElementById(id);
    if (!section) return;

    isScrollingRef.current = true;
    setActiveTab(id);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    section.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });

    // Following one of these links should land you *in* the section, the way
    // a real anchor would — otherwise the next Tab press resumes from the nav
    // and walks back through everything above it.
    section.focus({ preventScroll: true });

    // Allow the scroll spy to take over again after the scroll settles
    setTimeout(
      () => {
        isScrollingRef.current = false;
      },
      prefersReducedMotion ? 0 : 800,
    );
  }, []);

  // Track which section is in view on scroll
  // The actual scroll container is ContentArea (<main>), not our inner div
  useEffect(() => {
    const inner = scrollRef.current;
    if (!inner) return;
    const container = inner.closest('main') ?? inner;

    const TAB_IDS = TABS.map((t) => t.id);

    const handleScroll = () => {
      if (isScrollingRef.current) return;

      const containerRect = container.getBoundingClientRect();
      const threshold = containerRect.top + containerRect.height * 0.25;
      let current = TAB_IDS[0];

      for (const id of TAB_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }

      setActiveTab(current);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <PageMetaTags title="About" />

      <div className="flex flex-col flex-1">
        <SectionTabs
          tabs={TABS}
          activeTab={activeTab}
          onTabChange={handleTabClick}
        />

        {/* Plain sections, not tabpanels. All four are on screen at once and
            scrolled between, so they are landmarks on one page — `tabIndex={-1}`
            only exists so focus can be parked on the one you jumped to. */}
        <div ref={scrollRef} className="flex-1 isolate">
          <section
            id="bio"
            aria-label="Bio"
            tabIndex={-1}
            className="scroll-mt-24 focus:outline-none"
          >
            <BioView />
          </section>
          <section
            id="career"
            aria-label="Career"
            tabIndex={-1}
            className="scroll-mt-12 focus:outline-none [content-visibility:auto] [contain-intrinsic-size:auto_640px]"
          >
            <DeferredMount fallback={<SectionPlaceholder />}>
              <CareerView />
            </DeferredMount>
          </section>
          <section
            id="projects"
            aria-label="Projects"
            tabIndex={-1}
            className="scroll-mt-12 focus:outline-none [content-visibility:auto] [contain-intrinsic-size:auto_640px]"
          >
            <DeferredMount fallback={<SectionPlaceholder />}>
              <ProjectsView />
            </DeferredMount>
          </section>
          <section
            id="writings"
            aria-label="Writing"
            tabIndex={-1}
            className="scroll-mt-12 focus:outline-none [content-visibility:auto] [contain-intrinsic-size:auto_480px]"
          >
            <DeferredMount fallback={<SectionPlaceholder />}>
              <WritingView featuredWritings={featuredWritings} />
            </DeferredMount>
          </section>
        </div>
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
    },
  };
};
