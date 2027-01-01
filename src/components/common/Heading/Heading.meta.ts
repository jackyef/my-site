import type { ComponentMeta } from '../component-meta';
import { layoutStyles } from '../layout-styles.mjs';

export const headingMeta = {
  component: 'Heading',
  example: '<Heading level={4} as="h3"> {title} </Heading>',
  source: 'src/components/design-system/Scaffold.tsx',
  aliases: ['title'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Choosing a tag for its font size',
      why: 'The heading outline should reflect document structure.',
      instead: 'Choose level for appearance and as for semantics.',
    },
  ],
  limits: {},
  allowedStyles: [...layoutStyles],
} satisfies ComponentMeta;
