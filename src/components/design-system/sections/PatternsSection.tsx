import { Text } from '@/components/common/Text';

import { cn } from '@/utils/styles/classNames';

import { EFFECT_UTILITIES, LAYOUT_UTILITIES } from '../constants';
import { Block, CopyChip, Section, Snippet } from '../Scaffold';

export function PatternsSection() {
  return (
    <Section
      id="patterns"
      title="Layout patterns"
      intro="The homepage has room for a grid of widgets. Articles use a narrower column with space for a table of contents."
    >
      <Block
        title="Page padding"
        description="Side padding grows from 20px to 52px at 768px."
      >
        <div className="rounded-xl border border-(--color-border) bg-(--color-surface-raised) divide-y divide-(--color-border)">
          {LAYOUT_UTILITIES.map((u) => (
            <div
              key={u.name}
              className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
            >
              <div className="sm:w-[130px] shrink-0">
                <CopyChip value={u.name} className="-ml-[6px]" />
              </div>
              <div className="min-w-0">
                <Text variant="caption" color="ink-2">
                  {u.usage}
                </Text>
                <Text variant="caption-sm" className="font-mono">
                  {u.spec}
                </Text>
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block
        title="Effects"
        description="Copy a class name to reuse the effect."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {EFFECT_UTILITIES.map((u) => (
            <div
              key={u.name}
              className="rounded-lg border border-(--color-border) bg-(--color-surface-raised) px-4 py-3"
            >
              <CopyChip value={u.name} className="-ml-[6px]" />
              <Text variant="caption" className="px-[6px] mt-[2px]">
                {u.usage}
              </Text>
            </div>
          ))}
        </div>
      </Block>

      <Block
        title="Blueprint grid"
        description="Every third line on the page background is a little stronger."
      >
        <div className="blueprint-bg h-32 rounded-xl border border-(--color-border)" />
      </Block>

      <Block
        title="Borders and dividers"
        description="I use spacing between sections so the background grid stays visible."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-(--color-border) bg-(--color-surface-raised) px-4 py-4">
            <Text
              variant="caption"
              color="ink-2"
              className="font-semibold mb-1"
            >
              Cards and controls
            </Text>
            <Text variant="caption">
              A border separates a card from its background.
            </Text>
          </div>
          <div className="rounded-lg border border-dashed border-(--color-border) px-4 py-4">
            <Text
              variant="caption"
              color="ink-2"
              className="font-semibold mb-1"
            >
              Page sections
            </Text>
            <Text variant="caption">
              Leave space between sections with gap or padding.
            </Text>
          </div>
        </div>
      </Block>

      <Block
        title="Focus and selection"
        description="Press Tab to see the focus ring, then select a few words."
      >
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            className={cn(
              'px-4 py-2 rounded-full text-[13px] font-medium cursor-pointer',
              'border border-(--color-border-strong) bg-(--color-surface-raised) text-(--color-content-secondary)',
            )}
          >
            Tab to me
          </button>
          <Text variant="caption">
            Then try selecting <span className="font-semibold">this text</span>.
          </Text>
        </div>
        <Snippet
          lang="css"
          className="mt-4"
          code={`*:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

::selection {
  background-color: var(--color-selection-bg);
  color: var(--color-selection-text);
}`}
        />
      </Block>

      <Block
        title="Styling hierarchy"
        description="Here’s where I put styles for this site."
      >
        <ol role="list" className="list-none p-0 m-0 space-y-2">
          {[
            [
              'Tailwind utilities',
              'I use utilities for layout and colour, including text-(--color-content-primary).',
            ],
            [
              'globals.css utility class',
              'Shared layout rules like page-pad live here.',
            ],
            [
              'Goober',
              'Some older components use Goober for nested selectors.',
            ],
            ['Inline style', 'The swatches above get their colour at runtime.'],
          ].map(([title, body], i) => (
            <li
              key={title}
              className="flex gap-3 rounded-lg border border-(--color-border) bg-(--color-surface-raised) px-4 py-3"
            >
              <span className="shrink-0 w-5 h-5 rounded-full bg-(--color-surface-selected) text-(--color-accent-text) text-[11px] font-semibold flex items-center justify-center tabular-nums">
                {i + 1}
              </span>
              <div className="min-w-0">
                <Text variant="caption" color="ink-2" className="font-semibold">
                  {title}
                </Text>
                {/* Capped like every other reading column — a full-width list
                    row put this at 97 characters a line. The cap sits on the
                    text rather than the wrapper because `ch` resolves against
                    the element's own font-size, and this copy is 13px inside a
                    16px parent. */}
                <Text variant="caption" className="max-w-[66ch]">
                  {body}
                </Text>
              </div>
            </li>
          ))}
        </ol>
      </Block>
    </Section>
  );
}
