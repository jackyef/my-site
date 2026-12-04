/** Shared primitives in src/components/common/ are named exports. */

const isCommonFile = (filename) =>
  /(?:^|\/)src\/components\/common\//.test(filename.replaceAll('\\', '/'));

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'src/components/common must use named exports, not default exports.',
    },
    schema: [],
    messages: {
      defaultExport:
        'Export a named binding from src/components/common (export function X), not a default.',
    },
  },
  create(context) {
    if (!isCommonFile(context.filename)) return {};

    const report = (node) =>
      context.report({ node, messageId: 'defaultExport' });

    return {
      ExportDefaultDeclaration: report,
      ExportNamedDeclaration(node) {
        for (const specifier of node.specifiers) {
          if (specifier.exported.name === 'default') report(specifier);
        }
      },
    };
  },
};
