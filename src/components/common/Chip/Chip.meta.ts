import type { ComponentMeta } from '../component-meta';

export const chipMeta = {
  component: 'Chip',
  example: '<Chip>Default</Chip>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['badge'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Making a chip clickable',
      why: 'A chip has no keyboard interaction built in.',
      instead: 'Use Button for actions or SegmentedControl for selection.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
