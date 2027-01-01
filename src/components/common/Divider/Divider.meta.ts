import type { ComponentMeta } from '../ComponentMeta.ts';

export const horizontalDividerMeta = {
  component: 'HorizontalDivider',
  usage: 'Separate sections of long-form content.',
  tokens: ['color-border'],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['separator'],
  replaces: [],
  example: '<HorizontalDivider />',
} satisfies ComponentMeta;
