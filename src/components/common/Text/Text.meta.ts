import { layoutStyles, type ComponentMeta } from '../ComponentMeta.ts';

export const textMeta = {
  component: 'Text',
  usage: 'Use the variant to set reading size and the color prop for emphasis.',
  tokens: [
    'color-content-secondary',
    'color-content-tertiary',
    'text-caption',
    'text-body-sm',
  ],
  whenNotToUse: [
    {
      when: 'Overriding the font size via className',
      why: 'The variant sets size and leading together.',
      instead: 'Select the matching variant.',
    },
  ],
  allowedStyles: layoutStyles,
  limits: {},
  aliases: ['paragraph', 'caption'],
  replaces: [],
  example: '<Text variant="caption">Warming up the room…</Text>',
} satisfies ComponentMeta;
