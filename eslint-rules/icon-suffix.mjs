/** Lucide / Heroicons value imports must use the `*Icon` export name. */

const ICON_SOURCES =
  /^(lucide-react(?:\/.*)?|@heroicons\/react(?:\/.*)?)$/;

const isTypeImport = (node, specifier) =>
  node.importKind === 'type' || specifier.importKind === 'type';

const importedName = (specifier) => {
  if (specifier.type === 'ImportDefaultSpecifier') {
    return specifier.local.name;
  }
  if (specifier.type === 'ImportNamespaceSpecifier') {
    return null;
  }
  return specifier.imported.name;
};

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Icon components from lucide-react and @heroicons must be imported with an Icon suffix.',
    },
    schema: [],
    messages: {
      suffix:
        'Import "{{name}}" as "{{name}}Icon" (or the library\'s *Icon export).',
      namespace:
        'Do not namespace-import icon libraries; import named *Icon exports.',
    },
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        if (typeof node.source.value !== 'string') return;
        if (!ICON_SOURCES.test(node.source.value)) return;

        for (const specifier of node.specifiers) {
          if (isTypeImport(node, specifier)) continue;

          if (specifier.type === 'ImportNamespaceSpecifier') {
            context.report({ node: specifier, messageId: 'namespace' });
            continue;
          }

          const name = importedName(specifier);
          if (name && !name.endsWith('Icon')) {
            context.report({
              node: specifier,
              messageId: 'suffix',
              data: { name },
            });
          }
        }
      },
    };
  },
};
