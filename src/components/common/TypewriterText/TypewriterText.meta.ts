import type { ComponentMeta } from '../ComponentMeta.ts';

export const typewriterTextMeta = {
  component: 'TypewriterText',
  usage: 'Reveal a short phrase one character at a time.',
  tokens: [],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['typewriter'],
  replaces: [],
  example:
    '<TypewriterText text="Navigating the AI-era of software engineering..." />',
} satisfies ComponentMeta;
