import { useRef } from 'react';
import {
  CheckIcon,
  BlocksIcon,
  PaletteIcon,
  RulerIcon,
  TypeIcon,
  ContrastIcon,
  LayersIcon,
} from 'lucide-react';

import { PageHeader } from '@/components/common/PageHeader';
import { Text } from '@/components/common/Text';
import { SectionTabs, type Tab } from '@/components/layout/SectionTabs';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';
import { ColorSection } from '@/components/design-system/sections/ColorSection';
import { ComponentsSection } from '@/components/design-system/sections/ComponentsSection';
import { ContrastSection } from '@/components/design-system/sections/ContrastSection';
import { PatternsSection } from '@/components/design-system/sections/PatternsSection';
import { SurfaceSection } from '@/components/design-system/sections/SurfaceSection';
import { TypographySection } from '@/components/design-system/sections/TypographySection';
import { PageNav } from '@/components/design-system/PageNav';
import { usePageOutline } from '@/components/design-system/usePageOutline';
import {
  THEMES,
  SECTIONS,
  type SectionId,
} from '@/components/design-system/constants';

import { useTheme } from '@/hooks/useTheme';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

// Keyed by SectionId rather than string, so adding a section without an icon
// (or misspelling one) fails to compile instead of silently rendering nothing.
const SECTION_ICONS: Record<SectionId, React.ReactNode> = {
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

const title = 'Design system';
const description =
  'Compare the themes, try a reading font and inspect the components I use on jackyef.com.';

function ThemeSamples() {
  const { theme, setTheme } = useTheme();
  return (
    <div
      role="group"
      aria-label="Site theme"
      className="grid grid-cols-3 gap-2 sm:gap-4 mb-10"
    >
      {THEMES.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={theme === name}
          onClick={() => {
            if (name !== theme) setTheme(name);
          }}
          className="cursor-pointer rounded-xl text-left border border-(--color-border-strong) aria-pressed:ring-2 ring-(--color-accent-text) ring-offset-2 ring-offset-(--color-surface-page) transition-transform motion-safe:active:scale-[.98]"
        >
          <span
            data-theme={name}
            className="block rounded-[11px] overflow-hidden bg-(--color-surface-page) text-(--color-content-primary)"
          >
            <span className="flex justify-between items-center px-2 sm:px-4 pt-3 text-sm capitalize">
              {name}
              {theme === name && <CheckIcon size={16} aria-hidden />}
            </span>
            <span
              aria-hidden
              className="block px-2 sm:px-4 py-3 sm:py-5 font-serif text-3xl sm:text-5xl font-bold tracking-tight"
            >
              Aa<em className="text-(--color-accent-text)">.</em>
            </span>
            <span aria-hidden className="flex h-4 sm:h-6">
              {['ink', 'ink-2', 'ink-3', 'accent', 'accent-l', 'bg-active'].map(
                (token) => (
                  <span
                    key={token}
                    className="flex-1"
                    style={{ backgroundColor: 'var(--color-' + token + ')' }}
                  />
                ),
              )}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}

export default function DesignSystemPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const { outline, activeId, scrollTo } = usePageOutline(scopeRef);

  // The rail tracks individual components; the tab strip only knows sections,
  // so map a component anchor back to the section containing it.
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
        {/* Below the rail's breakpoint the strip is the only navigation. The
            hiding goes on SectionTabs itself: a wrapper would become the sticky
            bar's containing block and pin it to its own height, which is to say
            not pin it at all. */}
        <SectionTabs
          tabs={TABS}
          activeTab={activeSection}
          onTabChange={scrollTo}
          className="min-[1332px]:hidden"
        />

        {/* 880px column + 224px rail = 1104px inside the 1104px track, so the
            two fill it exactly and there is no slack to distribute.

            The rail's breakpoint has to be what that arrangement actually
            costs, not a round number near it. At 1200px there are 980px of
            content area beside the sidebar against the 1112 this needs, and
            since the column is `flex-1` it is the one that pays: it was
            rendering at 652px of content instead of 776 at 1200, 692 at 1240,
            732 at 1280, and only reaching its intended width at 1332. A page
            documenting the design system was quietly the wrong width on every
            laptop between those two numbers. 1332 is measured, not derived —
            the track picks up a few pixels from the flex context above it.

            The column drops `flex-1`, which is what let it grow past its own
            width in the first place: `flex: 1 1 0%` is a zero basis plus grow,
            and that beats .page-pad's `width: 880px` outright, so whenever the
            rail was absent the column simply took the whole track — 875px of
            content at 1199. Capping it with a max-w utility does not work
            either; .page-pad also sets `max-width: 100%`, and unlayered CSS
            outranks anything in Tailwind's utilities layer. Without the grow,
            `width: 880px` applies and `max-width: 100%` stays useful as the
            shrink rule for viewports too narrow to seat it.

            Between the grow and the breakpoint, this column had never actually
            rendered at its intended 776 below 1332. */}
        <div className="flex items-start justify-center w-[1104px] max-w-full min-w-0 mx-auto flex-1">
          <div ref={scopeRef} className="page-pad min-w-0 isolate">
            <PageHeader title={title} titleSpacing="mb-3" />
            <Text color="ink-2" className="mb-6 max-w-[60ch]">
              I use this page to check how the site looks in different themes.
              Pick one to try it across the site.
            </Text>
            <ThemeSamples />
            <div className="space-y-4 pb-16">
              <ColorSection />
              <ContrastSection />
              <SurfaceSection />
              <TypographySection />
              <ComponentsSection />
              <PatternsSection />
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
