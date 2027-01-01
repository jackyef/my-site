import type { ComponentMeta } from '../ComponentMeta.ts';

export const pageHeaderMeta = {
  component: 'PageHeader',
  usage:
    'Introduce a page with a title and optional eyebrow. Use level 2 on later sections of stacked pages.',
  tokens: ['text-page', 'color-content-primary', 'color-accent-text'],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['page title'],
  replaces: [],
  example: '<PageHeader eyebrow="About" title="README" titleSpacing="mb-6" />',
} satisfies ComponentMeta;
