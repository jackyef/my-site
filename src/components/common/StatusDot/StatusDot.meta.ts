import type { ComponentMeta } from '../ComponentMeta.ts';

export const statusDotMeta = {
  component: 'StatusDot',
  usage: 'Show a decorative activity marker beside a readable label.',
  tokens: ['color-success'],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['indicator'],
  replaces: [],
  example: '<StatusDot pulse={false} />',
} satisfies ComponentMeta;
