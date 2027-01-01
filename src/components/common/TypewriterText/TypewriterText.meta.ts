import type { ComponentMeta } from '../component-meta';

export const typewriterTextMeta = {
  component: 'TypewriterText',
  example: '<TypewriterText text="Good morning, Jakarta." />',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['typing effect'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Delaying essential instructions',
      why: 'A reader needs the complete message immediately.',
      instead: 'Use Text.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
