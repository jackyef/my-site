import type { ComponentMeta } from '../ComponentMeta.ts';

export const animatedNumberMeta = {
  component: 'AnimatedNumber',
  usage:
    'Animate a numeric reading or show the loading sequence for a missing value.',
  tokens: [],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['counter'],
  replaces: [],
  example: '<AnimatedNumber value={stats?.rating_last} />',
} satisfies ComponentMeta;
