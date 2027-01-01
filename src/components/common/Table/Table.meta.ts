import type { ComponentMeta } from '../component-meta';
import { layoutStyles } from '../layout-styles.mjs';

export const tableMeta = {
  component: 'Table',
  example:
    '<Table> <Table.THead> <Table.Tr> <Table.Th>Token</Table.Th> <Table.Th>Purpose</Table.Th> </Table.Tr> </Table.THead> <Table.TBody> <Table.Tr> <Table.Td>--color-ink</Table.Td> <Table.Td>Headings</Table.Td> </Table.Tr> <Table.Tr> <Table.Td>--color-ink-2</Table.Td> <Table.Td>Body copy</Table.Td> </Table.Tr> </Table.TBody> </Table>',
  source: 'src/components/design-system/sections/ComponentsSection.tsx',
  aliases: ['tabular data'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Building ordinary data tables from divs',
      why: 'Header and cell semantics help readers navigate.',
      instead: 'Compose Table with its header, body, row and cell components.',
    },
  ],
  limits: {},
  allowedStyles: [...layoutStyles],
} satisfies ComponentMeta;
