import type { ComponentMeta } from '../component-meta';

export const panelMeta = {
  component: 'Panel',
  example:
    '<Panel type="success" title="Success"> <Text variant="body-sm">Transcript copied.</Text> </Panel>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['notice'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Rebuilding a feedback message',
      why: 'Panel pairs status styling with content.',
      instead: 'Choose the matching Panel type.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
