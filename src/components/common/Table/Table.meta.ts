import { layoutStyles, type ComponentMeta } from '../ComponentMeta.ts';

export const tableMeta = {
  component: 'Table',
  usage: 'Render tabular data with the compound table elements.',
  tokens: ['color-surface-raised', 'color-border', 'color-content-primary'],
  whenNotToUse: [],
  allowedStyles: layoutStyles,
  limits: {},
  aliases: ['data table'],
  replaces: [],
  example:
    '<Table><Table.THead><Table.Tr><Table.Th>Step</Table.Th><Table.Th>Time taken</Table.Th><Table.Th>Speedup</Table.Th></Table.Tr></Table.THead></Table>',
} satisfies ComponentMeta;
