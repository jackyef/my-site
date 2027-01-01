import type { ComponentMeta } from '../component-meta';
import { layoutStyles } from '../layout-styles.mjs';

export const sectionLabelMeta = {
  component: 'SectionLabel',
  example: '<SectionLabel>{label}</SectionLabel>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['group label'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Styling group labels by hand',
      why: 'The shared label keeps tracking and contrast consistent.',
      instead: 'Use SectionLabel.',
    },
  ],
  limits: {},
  reviewPattern: {
    tags: ['span', 'div', 'p', 'h2', 'h3'],
    all: ['uppercase', 'tracking-', 'font-'],
    reason: 'SectionLabel pairs tracking with readable ink.',
  },
  allowedStyles: [...layoutStyles],
} satisfies ComponentMeta;
