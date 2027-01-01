import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Surface } from '@/components/common/Surface';
import { Text } from '@/components/common/Text';

import { cn } from '@/utils/styles/classNames';

import {
  KEYFRAMES,
  MOTION_STEPS,
  RADIUS_STEPS,
  SHADOW_TOKENS,
} from '../constants';
import { Block, CopyChip, Section } from '../Scaffold';

import styles from './Motion.module.css';

const longest = Math.max(...MOTION_STEPS.map(({ label }) => parseFloat(label)));

function ShadowSample({ token, usage }: { token: string; usage: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-24 rounded-xl border border-(--color-border) bg-(--color-bg-panel)"
        style={{ boxShadow: `var(${token})` }}
      />
      <div>
        <CopyChip value={token} className="-ml-[6px]" />
        <Text variant="caption" color="ink-3" className="px-[6px]">
          {usage}
        </Text>
      </div>
    </div>
  );
}

export function SurfaceSection() {
  const [speed, setSpeed] = useState<'normal' | 'slow'>('normal');
  const [motionKey, setMotionKey] = useState(0);

  return (
    <Section
      id="surfaces"
      title="Surfaces and motion"
      intro="A card casts a small shadow. A menu needs a deeper one so you can see where it overlaps the page."
    >
      <Block
        title="Elevation"
        description="Switch the site theme to compare shadows on a different background."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHADOW_TOKENS.map((s) => (
            <ShadowSample key={s.token} token={s.token} usage={s.usage} />
          ))}
        </div>
      </Block>

      <Block
        title="Surface elevations"
        description="Set the elevation prop on Surface to choose a shadow."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(['none', 'sm', 'md', 'lg'] as const).map((elevation) => (
            <Surface
              key={elevation}
              elevation={elevation}
              rounded="xl"
              className="px-4 py-5 text-center"
            >
              <code className="font-mono text-[12px] text-(--color-ink-2)">
                elevation=&quot;{elevation}&quot;
              </code>
            </Surface>
          ))}
        </div>
      </Block>

      <Block
        title="Radius"
        description="Cards use rounded corners. Buttons use the full radius."
      >
        <div className="flex flex-wrap gap-5">
          {RADIUS_STEPS.map((r) => (
            <div key={r.label} className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  'w-20 h-20 border border-(--color-border-hi) bg-(--color-bg-active)',
                  r.className,
                )}
              />
              <div className="text-center">
                <code className="block font-mono text-[11px] text-(--color-ink-2)">
                  {r.className}
                </code>
                <span className="text-[10px] text-(--color-ink-3) tabular-nums">
                  {r.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block
        title="Borders"
        description="Use a stronger border to make an input easier to spot."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ['--color-border', 'Default hairline'],
            ['--color-border-hi', 'Controls, higher contrast'],
          ].map(([token, label]) => (
            <div
              key={token}
              className="rounded-lg border-2 bg-(--color-bg-panel) px-4 py-5"
              style={{ borderColor: `var(${token})` }}
            >
              <CopyChip value={token} className="-ml-[6px]" />
              <Text variant="caption" color="ink-3" className="px-[6px]">
                {label}
              </Text>
            </div>
          ))}
        </div>
      </Block>

      <Block
        title="Motion"
        description={
          <>
            <span className="motion-reduce:hidden">
              Replay starts all tracks together. Slow them down to compare
              finish times.
            </span>
            <span className="motion-safe:hidden">
              Reduced motion is on. The tracks show relative durations without
              animation.
            </span>
          </>
        }
        aside={
          <div className="flex items-center gap-3 motion-reduce:hidden">
            <SegmentedControl<'normal' | 'slow'>
              options={[
                { value: 'normal', label: '1×' },
                { value: 'slow', label: '¼×' },
              ]}
              value={speed}
              onChange={(value) => {
                setSpeed(value);
                setMotionKey((k) => k + 1);
              }}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setMotionKey((k) => k + 1)}
            >
              Replay
            </Button>
          </div>
        }
      >
        <ul className="divide-y divide-(--color-border) mb-6">
          {MOTION_STEPS.map(({ label, usage }) => (
            <li
              key={label}
              className="grid grid-cols-6 items-center gap-x-3 gap-y-1 py-3"
            >
              <code className="font-mono text-xs tabular-nums text-(--color-accent-text)">
                {label}
              </code>
              <div
                aria-hidden="true"
                className="col-span-5 sm:col-span-2 h-2 rounded-full bg-(--color-bg-active) overflow-hidden"
              >
                <div
                  key={motionKey}
                  className={cn(
                    styles.track,
                    'h-full origin-left rounded-full bg-(--color-accent)',
                  )}
                  style={{
                    animationDuration:
                      speed === 'normal' ? label : parseFloat(label) * 4 + 'ms',
                    width: (parseFloat(label) / longest) * 100 + '%',
                  }}
                />
              </div>
              <Text
                as="span"
                variant="caption"
                className="col-span-5 col-start-2 sm:col-span-3"
              >
                {usage}
              </Text>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-4">
          {KEYFRAMES.map((k) => (
            <div
              key={k.name}
              className="flex items-center gap-3 rounded-lg border border-(--color-border) bg-(--color-bg-panel) px-4 py-3"
            >
              <span
                className={cn(
                  'bg-(--color-accent) shrink-0',
                  k.name === 'cursor-blink'
                    ? 'w-0.5 h-5'
                    : 'size-3 rounded-full',
                  k.className,
                )}
                aria-hidden="true"
              />
              <div>
                <code className="block font-mono text-[11px] text-(--color-ink-2)">
                  {k.name}
                </code>
                <span className="text-[10px] text-(--color-ink-3)">
                  {k.usage}
                </span>
              </div>
            </div>
          ))}
        </div>

        <Text variant="caption" color="ink-3" className="mt-4 max-w-[68ch]">
          With reduced motion enabled, the site skips page transitions and
          shortens CSS animations.
        </Text>
      </Block>
    </Section>
  );
}
