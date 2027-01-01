import type { ComponentMeta } from '../component-meta';
import { layoutStyles } from '../layout-styles.mjs';

export const buttonMeta = {
  component: 'Button',
  example: '<Button variant="secondary">Secondary</Button>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['action'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Overriding padding, type, radius, colors or states',
      why: 'The shared control coordinates sizes and feedback.',
      instead: 'Use size and variant. Use TextLink for inline navigation.',
    },
  ],
  limits: {},
  reviewPattern: {
    tags: ['button'],
    all: ['rounded-', 'px-', 'py-'],
    reason: 'Shared buttons provide target sizing and disabled feedback.',
  },
  reviewPerFile: {
    prop: 'variant',
    value: 'primary',
    defaultValue: 'primary',
    max: 1,
  },
  allowedStyles: [...layoutStyles],
} satisfies ComponentMeta;
