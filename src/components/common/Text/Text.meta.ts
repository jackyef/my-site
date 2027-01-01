import type { ComponentMeta } from '../component-meta';
import { layoutStyles } from '../layout-styles.mjs';

export const textMeta = {
  component: 'Text',
  example: '<Text variant="caption">Point at me.</Text>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['paragraph'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Recreating typography with classes',
      why: 'The type scale pairs size with leading and readable ink.',
      instead: 'Choose variant and color.',
    },
  ],
  limits: {},
  allowedStyles: [...layoutStyles],
} satisfies ComponentMeta;
