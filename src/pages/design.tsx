import dynamic from 'next/dynamic';
import { useRef, type ReactNode } from 'react';
import {
  BlocksIcon,
  PaletteIcon,
  RulerIcon,
  TypeIcon,
  ContrastIcon,
  LayersIcon,
} from 'lucide-react';

import { DeferredMount } from '@/components/common/DeferredMount';
import { PageHeader } from '@/components/common/PageHeader';
import { Text } from '@/components/common/Text';
import { SectionTabs, type Tab } from '@/components/layout/SectionTabs';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';
import { PageNav } from '@/components/design-system/PageNav';
import { usePageOutline } from '@/components/design-system/usePageOutline';
import {
  COLOR_GROUPS,
  SECTIONS,
  type SectionId,
} from '@/components/design-system/constants';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

// Sections resolve tokens / Prism / component demos client-side — SSR would
// ship ~200KB of empty-or-stale markup. Keep the shell static; mount chunks
// near the viewport (idle fallback covers deep links / e2e).
const ColorSection = dynamic(
  () =>
    import('@/components/design-system/sections/ColorSection').then(
      (m) => m.ColorSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);
const ContrastSection = dynamic(
  () =>
    import('@/components/design-system/sections/ContrastSection').then(
      (m) => m.ContrastSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);
const SurfaceSection = dynamic(
  () =>
    import('@/components/design-system/sections/SurfaceSection').then(
      (m) => m.SurfaceSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);
const TypographySection = dynamic(
  () =>
    import('@/components/design-system/sections/TypographySection').then(
      (m) => m.TypographySection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);
const ComponentsSection = dynamic(
  () =>
    import('@/components/design-system/sections/ComponentsSection').then(
      (m) => m.ComponentsSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);
const PatternsSection = dynamic(
  () =>
    import('@/components/design-system/sections/PatternsSection').then(
      (m) => m.PatternsSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

function SectionSkeleton() {
  return (
    <div className="pt-10 space-y-4" aria-hidden="true">
      <div className="h-3 w-20 rounded bg-(--color-bg-hover) animate-skeleton" />
      <div className="h-8 w-2/3 max-w-md rounded bg-(--color-bg-hover) animate-skeleton" />
      <div className="h-24 w-full rounded-lg bg-(--color-bg-hover) animate-skeleton" />
    </div>
  );
}

const SECTION_ICONS: Record<SectionId, ReactNode> = {
  color: <PaletteIcon size={14} aria-hidden="true" />,
  contrast: <ContrastIcon size={14} aria-hidden="true" />,
  surfaces: <LayersIcon size={14} aria-hidden="true" />,
  typography: <TypeIcon size={14} aria-hidden="true" />,
  components: <BlocksIcon size={14} aria-hidden="true" />,
  patterns: <RulerIcon size={14} aria-hidden="true" />,
};

const TABS: Tab[] = SECTIONS.map((section) => ({
  id: section.id,
  label: section.label,
  icon: SECTION_ICONS[section.id],
}));

const TOKEN_COUNT = COLOR_GROUPS.reduce((n, g) => n + g.tokens.length, 0);

const STATS = [
  { value: `${TOKEN_COUNT}`, label: 'Colour tokens' },
  { value: '3', label: 'Themes' },
  { value: '6', label: 'Type pairings' },
  { value: '16', label: 'Primitives' },
];

const title = 'Design system';
const description =
  'The tokens, type and components this site is built from — measured live, in every theme.';

export default function DesignSystemPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const { outline, activeId, scrollTo } = usePageOutline(scopeRef);

  const activeSection =
    outline.find(
      (entry) =>
        entry.id === activeId ||
        entry.children.some((child) => child.id === activeId),
    )?.id ?? SECTIONS[0].id;

  return (
    <>
      <PageMetaTags
        title={`${title} | Jacky Efendi`}
        description={description}
        image={createOgImageUrl({ title, description })}
      />

      <div className="flex flex-col flex-1">
        <SectionTabs
          tabs={TABS}
          activeTab={activeSection}
          onTabChange={scrollTo}
          className="min-[1332px]:hidden"
        />

        <div className="flex items-start justify-center w-[1104px] max-w-full min-w-0 mx-auto flex-1">
          <div ref={scopeRef} className="page-pad min-w-0 isolate">
            <PageHeader
              eyebrow="Design system"
              title={
                <>
                  What this site is <em>made of</em>
                </>
              }
              titleSpacing="mb-4"
            />

            <Text variant="lead" color="ink-3" className="max-w-[62ch] mb-7">
              One accent, four inks, three themes and sixteen primitives. Every
              value on this page is read out of the live stylesheet rather than
              copied into it, so this is a measurement of the system rather than
              a description of it.
            </Text>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-(--color-border) bg-(--color-bg-panel) px-3 py-[10px]"
                >
                  <dt className="text-[11px] font-semibold tracking-[0.08em] uppercase text-(--color-ink-3)">
                    {stat.label}
                  </dt>
                  <dd className="text-2xl font-bold font-serif text-(--color-ink) tabular-nums leading-tight">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <Text variant="caption" color="ink-3" className="mb-2 max-w-[66ch]">
              Tokens live in{' '}
              <code className="font-mono">src/styles/globals.css</code>;
              primitives in{' '}
              <code className="font-mono">src/components/common/</code>. This
              page is the live spec — it reads those files, it does not copy
              them.
            </Text>

            <div className="space-y-4 pb-16">
              <DeferredMount fallback={<SectionSkeleton />}>
                <ColorSection />
              </DeferredMount>
              <DeferredMount fallback={<SectionSkeleton />}>
                <ContrastSection />
              </DeferredMount>
              <DeferredMount fallback={<SectionSkeleton />}>
                <SurfaceSection />
              </DeferredMount>
              <DeferredMount fallback={<SectionSkeleton />}>
                <TypographySection />
              </DeferredMount>
              <DeferredMount fallback={<SectionSkeleton />}>
                <ComponentsSection />
              </DeferredMount>
              <DeferredMount fallback={<SectionSkeleton />}>
                <PatternsSection />
              </DeferredMount>
            </div>
          </div>

          <aside className="hidden min-[1332px]:block w-56 shrink-0 pt-10 pb-10 pl-4 sticky top-0 max-h-dvh overflow-y-auto">
            <PageNav
              outline={outline}
              activeId={activeId}
              onNavigate={scrollTo}
            />
          </aside>
        </div>
      </div>
    </>
  );
}
