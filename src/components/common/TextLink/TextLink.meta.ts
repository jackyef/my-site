import type { ComponentMeta } from '../ComponentMeta.ts';

export const textLinkMeta = {
  component: 'TextLink',
  usage:
    'Link a phrase in prose or use standalone for an independent destination.',
  tokens: ['color-accent-text'],
  whenNotToUse: [
    {
      when: 'Adding vertical padding to an independent link',
      why: 'Touch targets need a consistent height without affecting inline prose.',
      instead: 'Use standalone.',
    },
  ],
  allowedStyles: [],
  limits: {},
  aliases: ['inline link'],
  replaces: [],
  example: '<TextLink href="/about">about page</TextLink>',
} satisfies ComponentMeta;
