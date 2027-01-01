import type { ComponentMeta } from '../ComponentMeta.ts';

export const panelMeta = {
  component: 'Panel',
  usage: 'Explain a status or display an advisory with a title.',
  tokens: [
    'color-info-bg',
    'color-warning-bg',
    'color-success-bg',
    'color-danger-bg',
  ],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['callout'],
  replaces: [],
  example:
    '<Panel type="success" title="Success"><Text variant="body-sm">Transcript copied.</Text></Panel>',
} satisfies ComponentMeta;
