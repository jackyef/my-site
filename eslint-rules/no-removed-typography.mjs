const REMOVED = new Set(['PageTitle', 'Paragraph', 'SectionTitle']);

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'PageTitle, Paragraph, and SectionTitle were removed; use PageHeader, Text, or Heading.',
    },
    schema: [],
    messages: {
      removed:
        '{{name}} was removed. Use PageHeader, Text, or Heading from src/components/common.',
    },
  },
  create(context) {
    return {
      ImportSpecifier(node) {
        const name = node.imported.name;
        if (REMOVED.has(name)) {
          context.report({
            node,
            messageId: 'removed',
            data: { name },
          });
        }
      },
      ImportDefaultSpecifier(node) {
        const name = node.local.name;
        if (REMOVED.has(name)) {
          context.report({
            node,
            messageId: 'removed',
            data: { name },
          });
        }
      },
    };
  },
};
