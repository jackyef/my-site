import type { ComponentMeta } from '../ComponentMeta.ts';

export const segmentedControlMeta = {
  component: 'SegmentedControl',
  usage:
    'Choose a single value from a short list. Null leaves the track empty.',
  tokens: [
    'shadow-inset',
    'shadow-thumb',
    'background-image-cap-face',
    'radius-track',
    'radius-nested',
    'duration-segment',
    'color-content-primary',
    'color-content-secondary',
    'color-surface-hover',
    'font-key',
    'text-label',
    'text-caption',
  ],
  whenNotToUse: [
    {
      when: 'Resizing child buttons with descendant selectors',
      why: 'The label and hit area need to scale together.',
      instead: 'Use size="touch" for the larger target.',
    },
  ],
  allowedStyles: [],
  limits: {},
  aliases: ['segmented picker'],
  replaces: [],
  example:
    '<SegmentedControl options={THEME_OPTIONS} value={theme} onChange={onThemeChange} className="theme-control w-full" labelClassName="hidden lg:inline" />',
} satisfies ComponentMeta;
