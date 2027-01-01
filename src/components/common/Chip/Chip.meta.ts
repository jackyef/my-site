import type { ComponentMeta } from '../ComponentMeta.ts';

export const chipMeta = {
  component: 'Chip',
  usage: 'Label a category or a short piece of metadata.',
  tokens: [
    'color-accent-subtle',
    'color-accent-tint',
    'color-accent-text',
    'text-meta',
  ],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['tag', 'badge'],
  replaces: [],
  example: '<Chip variant="highlight" size="xs">latest</Chip>',
} satisfies ComponentMeta;
