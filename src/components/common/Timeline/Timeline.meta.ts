import type { ComponentMeta } from '../ComponentMeta.ts';

export const timelineMeta = {
  component: 'Timeline',
  usage:
    'Compare consecutive, non-overlapping periods ordered oldest first. Dates include both endpoints.',
  tokens: [
    'color-surface-hover',
    'background-image-action-face',
    'background-image-cap-face',
    'shadow-inset',
    'shadow-action',
    'font-key',
  ],
  whenNotToUse: [
    {
      when: 'The choices have no duration',
      why: 'Bar width encodes elapsed time.',
      instead: 'Use SegmentedControl for equal choices.',
    },
  ],
  allowedStyles: [],
  limits: {},
  aliases: ['career timeline'],
  replaces: [],
  example:
    '<Timeline id="career" items={periods} selected={index} onSelect={setIndex} />',
} satisfies ComponentMeta;
