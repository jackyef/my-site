import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckIcon } from 'lucide-react';

import { Heading } from '@/components/common/Heading';
import { SectionLabel } from '@/components/common/SectionLabel';
import { Text } from '@/components/common/Text';

import { useFontPairing } from '@/hooks/useFontPairing';

import { FONT_PAIRINGS } from '@/utils/fonts';
import { cn } from '@/utils/styles/classNames';

import { Block, Section, Snippet } from '../Scaffold';

const DISPLAY_SCALE = ['hero', 'page', 1, 2, 3, 4] as const;
const TEXT_SCALE = [
  'lead',
  'body',
  'body-sm',
  'caption',
  'caption-sm',
] as const;

function TypeSample({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState('');
  useEffect(() => {
    const sample = ref.current?.firstElementChild;
    if (!sample) return;
    const observer = new ResizeObserver(() => {
      const style = getComputedStyle(sample);
      const pixels = (value: string) =>
        Math.round(parseFloat(value) * 10) / 10 + 'px';
      setMetrics(
        pixels(style.fontSize) +
          ' / ' +
          pixels(style.lineHeight) +
          ' · ' +
          style.fontWeight,
      );
    });
    observer.observe(sample);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="px-4 py-4">
      <div className="flex flex-wrap justify-between gap-1 font-mono text-[11px] text-(--color-ink-3) mb-2">
        <span>{label}</span>
        <span className="tabular-nums">{metrics}</span>
      </div>
      <div ref={ref}>{children}</div>
    </div>
  );
}

export function TypographySection() {
  const { pairing, setPairing } = useFontPairing();

  return (
    <Section
      id="typography"
      title="Typography"
      intro="Choose a reading font for the site. The headings keep their serif face."
    >
      <Block
        title="Reading font"
        description="Compare the same line in each font. Your choice also applies to articles."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {FONT_PAIRINGS.map((option) => {
            const isActive = pairing === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setPairing(option.id)}
                aria-pressed={isActive}
                className={cn(
                  'text-left rounded-xl border px-4 py-[14px] cursor-pointer',
                  'transition-[background,border-color] duration-[180ms]',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus-ring)',
                  isActive
                    ? 'border-(--color-accent-l) bg-(--color-bg-active)'
                    : 'border-(--color-border) bg-(--color-bg-panel) hover:border-(--color-border-hi)',
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-[6px]">
                  <span
                    className="text-[15px] font-semibold text-(--color-ink)"
                    style={{ fontFamily: `var(${option.cssVar})` }}
                  >
                    {option.label}
                  </span>
                  {isActive && (
                    <CheckIcon
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-(--color-accent-text)"
                    />
                  )}
                </div>
                <p
                  className="text-base leading-[1.55] text-(--color-ink-2) m-0"
                  style={{ fontFamily: `var(${option.cssVar})` }}
                >
                  A slow train to Jakarta, 07:45.
                </p>
              </button>
            );
          })}
        </div>
      </Block>

      <div id="logo" className="scroll-mt-20">
        <Block
          title="The sidebar logo"
          aside={
            <span
              aria-hidden="true"
              className="sidebar-logo flex pr-1 text-(--color-accent-text)"
            >
              <span>
                jf<span>()</span>
              </span>
            </span>
          }
        >
          <div className="grid gap-3 max-w-[68ch]">
            <Text variant="body-sm">
              The logo started with the first and last letters of jackyef. When
              I saw them together in the narrow sidebar, I did a double take. In
              Fraunces Italic, <em className="font-serif">jf</em> looks a lot
              like <code>if</code>. I added the parentheses as a little nod to
              the code behind the site.
            </Text>
            <Text variant="body-sm">
              Both letters dip below the baseline, so I lowered the parentheses
              by 2px to center them against the full height of the letters. At
              16px they were barely visible, so the favicon keeps just the two
              letters.
            </Text>
          </div>
        </Block>
      </div>

      <Block
        title="Display scale"
        description="Resize the window to see the current size, line height and weight of each heading."
      >
        {/* Specimen under its own spec rather than beside it. Side by side, the
            largest steps only got a fraction of the column and clipped after a
            few letters — which is the one thing a type ladder must not do. */}
        <div className="rounded-xl border border-(--color-border) bg-(--color-bg-panel) divide-y divide-(--color-border)">
          {DISPLAY_SCALE.map((level) => (
            <TypeSample key={level} label={'Heading · ' + level}>
              <Heading level={level} as="p">
                Jakarta
              </Heading>
            </TypeSample>
          ))}
        </div>
      </Block>

      <Block
        title="Text scale"
        description="Each sample uses the default colour for its Text variant."
      >
        <div className="rounded-xl border border-(--color-border) bg-(--color-bg-panel) divide-y divide-(--color-border)">
          {TEXT_SCALE.map((variant) => (
            <TypeSample key={variant} label={'Text · ' + variant}>
              <Text variant={variant}>A slow train to Jakarta, 07:45.</Text>
            </TypeSample>
          ))}
        </div>
      </Block>

      <Block
        title="Labels"
        description="The accent label introduces a page. The quieter label groups related links or controls."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-(--color-border) bg-(--color-bg-panel) px-4 py-4">
            <p className="eyebrow mb-2">Latest writing</p>
            <code className="font-mono text-[11px] text-(--color-ink-3)">
              .eyebrow
            </code>
          </div>
          <div className="rounded-lg border border-(--color-border) bg-(--color-bg-panel) px-4 py-4">
            <SectionLabel className="mb-2">On this page</SectionLabel>
            <code className="font-mono text-[11px] text-(--color-ink-3)">
              &lt;SectionLabel&gt;
            </code>
          </div>
        </div>
      </Block>

      <Block
        title="Code"
        description="IBM Plex Sans pairs with IBM Plex Mono. The other reading fonts use JetBrains Mono."
      >
        <Snippet
          lang="css"
          code={`/* Font stacks */
--font-sans:  var(--font-text-face), system-ui, sans-serif;
--font-serif: var(--font-display-face), Georgia, serif;
--font-mono:  var(--font-mono-face), ui-monospace, SFMono-Regular, monospace;`}
        />
      </Block>
    </Section>
  );
}
