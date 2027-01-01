import type { ComponentMeta } from '../component-meta';

export const horizontalDividerMeta = {
  component: 'HorizontalDivider',
  example: '<HorizontalDivider />',
  source:
    'src/pages/posts/transitioning-between-2-different-elements-with-flip/index.mdx',
  aliases: ['separator'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Separating every group with lines',
      why: 'Excess rules obscure grouping.',
      instead: 'Group related content with spacing first.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
