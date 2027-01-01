import type { ComponentMeta } from '../ComponentMeta.ts';

export const cardMeta = {
  component: 'Card',
  usage:
    'Group content with a shared padding choice and optional hover elevation.',
  tokens: ['color-surface-raised', 'shadow-card', 'shadow-lift'],
  whenNotToUse: [
    {
      when: 'Overriding the interior padding at a call site',
      why: 'Local padding breaks the shared rhythm.',
      instead: 'Use the padding prop.',
    },
  ],
  allowedStyles: [],
  limits: {},
  aliases: ['content card'],
  replaces: [],
  example:
    '<Card padding="md" hover><Text variant="body-sm">hover</Text><Text variant="caption">Point at me.</Text></Card>',
} satisfies ComponentMeta;
