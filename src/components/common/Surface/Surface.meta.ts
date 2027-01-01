import type { ComponentMeta } from '../component-meta';
import { layoutStyles } from '../layout-styles.mjs';

export const surfaceMeta = {
  component: 'Surface',
  example: '<Surface elevation="md" rounded="xl" as="section"> … </Surface>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['elevation'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Rendering a standard padded card',
      why: 'Card already coordinates spacing and hover.',
      instead: 'Use Card with padding and hover.',
    },
  ],
  limits: {},
  allowedStyles: [...layoutStyles],
} satisfies ComponentMeta;
