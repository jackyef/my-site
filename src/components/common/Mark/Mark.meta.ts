import { layoutStyles, type ComponentMeta } from '../ComponentMeta.ts';

export const markMeta = {
  component: 'Mark',
  usage: 'Emphasize an inline passage as it comes into view.',
  tokens: ['color-accent-tint'],
  whenNotToUse: [],
  allowedStyles: layoutStyles,
  limits: {},
  aliases: ['highlighted passage'],
  replaces: [],
  example: '<Mark>will also change over time</Mark>',
} satisfies ComponentMeta;
