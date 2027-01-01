import type { ComponentMeta } from '../component-meta';

export const animatedNumberMeta = {
  component: 'AnimatedNumber',
  example: '<AnimatedNumber value={1847} />',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['counter'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Showing a value that needs immediate stable reading',
      why: 'Intermediate digits may be mistaken for the result.',
      instead: 'Render static Text.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
