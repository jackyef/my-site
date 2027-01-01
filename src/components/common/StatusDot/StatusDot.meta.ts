import type { ComponentMeta } from '../component-meta';

export const statusDotMeta = {
  component: 'StatusDot',
  example: '<StatusDot pulse={false} />',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['indicator'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Conveying status only through color',
      why: 'The dot is hidden from assistive technology.',
      instead:
        'Pair it with visible Text or an accessible label on its parent.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
