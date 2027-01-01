import type { ComponentMeta } from '../component-meta';

export const segmentedControlMeta = {
  component: 'SegmentedControl',
  example:
    '<SegmentedControl options={TC_OPTIONS} value={tc} onChange={setTc} className="w-fit" />',
  source: 'src/components/home/WidgetGrid.tsx',
  aliases: ['option switcher'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Restyling descendant buttons',
      why: 'The selection pill depends on the shared geometry.',
      instead:
        'Choose size="touch" for large targets. Review groups above five options.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
