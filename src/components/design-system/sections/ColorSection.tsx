import { Text } from '@/components/common/Text';

import { cn } from '@/utils/styles/classNames';

import { COLOR_GROUPS, THEMES, type TokenSpec } from '../constants';
import { toHex } from '../color';
import { useResolvedTokens } from '../useResolvedTokens';
import { Block, CopyChip, Section, copyWithFeedback } from '../Scaffold';

const ALL_COLOR_TOKENS = COLOR_GROUPS.flatMap((g) =>
  g.tokens.map((t) => t.token),
);

function SwatchCell({
  value,
  theme,
}: {
  value: string | undefined;
  theme: string;
}) {
  const hex = value ? toHex(value) : '';
  return (
    <button
      type="button"
      disabled={!hex}
      aria-label={`Copy ${theme} ${hex}`}
      title={`Copy ${hex}`}
      onClick={() => copyWithFeedback(hex)}
      className="flex flex-col items-stretch gap-[5px] min-w-0 rounded-md text-left cursor-pointer hover:underline underline-offset-2"
    >
      <span
        data-theme={theme}
        className="h-9 rounded-md border border-(--color-border)"
        style={{ backgroundColor: value }}
      />
      <span className="font-mono text-[11px] leading-none text-(--color-content-tertiary) tabular-nums truncate">
        {/* The column headers are desktop-only, so each swatch names its own
            theme once the grid stacks. */}
        <span className="block mb-1 md:hidden uppercase tracking-[0.06em]">
          {theme}
        </span>
        {hex || '—'}
      </span>
    </button>
  );
}

function TokenRow({
  spec,
  values,
}: {
  spec: TokenSpec;
  values: Record<string, Record<string, string>>;
}) {
  return (
    <div className="grid grid-cols-3 md:grid-cols-[minmax(0,1fr)_repeat(3,minmax(72px,110px))] gap-x-2 md:gap-x-4 gap-y-2 items-start py-3 border-b border-(--color-border) last:border-0">
      <div className="min-w-0 col-span-3 md:col-span-1">
        <CopyChip value={spec.token} className="-ml-[6px]" />
        <Text variant="caption" color="ink-3" className="mt-[1px]">
          {spec.usage}
        </Text>
      </div>
      {THEMES.map((theme) => (
        <SwatchCell
          key={theme}
          theme={theme}
          value={values[theme]?.[spec.token]}
        />
      ))}
    </div>
  );
}

export function ColorSection() {
  const resolved = useResolvedTokens(ALL_COLOR_TOKENS);

  return (
    <Section
      id="color"
      title="Colour"
      intro="Select a name to copy the CSS variable or a swatch to copy its hex value."
    >
      {COLOR_GROUPS.map((group) => (
        <Block
          key={group.id}
          title={group.title}
          description={group.description}
        >
          <div className="rounded-xl border border-(--color-border) bg-(--color-surface-raised) px-4 py-1">
            {/* Column headers, desktop only — on mobile each swatch is wide
                enough to read without one. */}
            <div className="hidden md:grid grid-cols-[minmax(0,1fr)_repeat(3,minmax(72px,110px))] gap-x-4 pt-3 pb-1">
              <span />
              {THEMES.map((theme) => (
                <span
                  key={theme}
                  className="text-[10px] font-semibold tracking-[0.08em] uppercase text-(--color-content-tertiary)"
                >
                  {theme}
                </span>
              ))}
            </div>
            {group.tokens.map((spec) => (
              <TokenRow key={spec.token} spec={spec} values={resolved} />
            ))}
          </div>
        </Block>
      ))}

      <Block
        title="Tailwind classes"
        description="Use the variable directly in a Tailwind class."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['bg-(--color-surface-raised)', 'Backgrounds'],
            ['text-(--color-content-secondary)', 'Text'],
            ['border-(--color-border)', 'Borders'],
            ['shadow-(--shadow-lift)', 'Shadows'],
          ].map(([cls, label]) => (
            <div
              key={cls}
              className={cn(
                'flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-[10px]',
                'border border-(--color-border) bg-(--color-surface-raised)',
              )}
            >
              <code className="font-mono text-[12px] text-(--color-accent-text)">
                {cls}
              </code>
              <span className="text-[11px] text-(--color-content-tertiary) shrink-0">
                {label}
              </span>
            </div>
          ))}
        </div>
      </Block>
    </Section>
  );
}
