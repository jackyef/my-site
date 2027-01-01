import type { ComponentMeta } from '../component-meta';

export const cardMeta = {
  component: 'Card',
  example:
    '<Card padding="md" hover> <Text variant="body-sm">hover</Text> <Text variant="caption">Point at me.</Text> </Card>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['content card'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Assembling ordinary card styles by hand',
      why: 'Padding and lift should stay consistent.',
      instead: 'Use Card padding and hover.',
    },
  ],
  limits: {},
  reviewPattern: {
    tags: ['section', 'article', 'div'],
    all: ['rounded-', 'bg-', 'shadow-', 'p-'],
    reason: 'Card keeps padding and elevation consistent.',
  },
  allowedStyles: [],
} satisfies ComponentMeta;
