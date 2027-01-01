import type { ComponentMeta } from '../component-meta';
import { layoutStyles } from '../layout-styles.mjs';

export const markMeta = {
  component: 'Mark',
  example: '<Mark>will also change over time</Mark>',
  source: 'src/pages/about/readme.mdx',
  aliases: ['highlight'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Adding emphasis without a highlight effect',
      why: 'Motion draws attention away from the sentence.',
      instead: 'Use em or strong for semantic emphasis.',
    },
  ],
  limits: {},
  allowedStyles: [...layoutStyles],
} satisfies ComponentMeta;
