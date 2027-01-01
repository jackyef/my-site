import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from 'yaml';

type Tokens = Record<string, string>;
interface Design {
  primitives: Record<string, Tokens>;
  colors: Tokens;
  theme: Tokens;
  rounded: Tokens;
  spacing: Tokens;
  typography: Record<
    string,
    {
      fontSize: string;
      lineHeight?: string;
      fontWeight?: number;
      letterSpacing?: string;
    }
  >;
  modes: Record<string, Tokens>;
  pairings: Record<string, Tokens>;
  deprecated: Tokens;
}

export function readDesign(
  markdown = readFileSync('DESIGN.md', 'utf8'),
): Design {
  const header = /^---\r?\n([\s\S]+?)\r?\n---(?:\r?\n|$)/.exec(markdown);
  if (!header) throw new Error('Missing DESIGN.md front matter');
  return parse(header[1]);
}

function namespace(prefix: string, values: Tokens): Tokens {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [prefix + '-' + key, value]),
  );
}

export function resolveTheme(design: Design) {
  const common = {
    ...design.theme,
    ...namespace('radius', design.rounded),
    ...namespace('spacing', design.spacing),
  };
  for (const [name, style] of Object.entries(design.typography)) {
    const key = 'text-' + name;
    common[key] = style.fontSize;
    if (style.lineHeight) common[key + '--line-height'] = style.lineHeight;
    if (style.fontWeight)
      common[key + '--font-weight'] = String(style.fontWeight);
    if (style.letterSpacing)
      common[key + '--letter-spacing'] = style.letterSpacing;
  }
  const modes: Record<string, Tokens> = {};
  for (const [name, overrides] of Object.entries(design.modes)) {
    const values = {
      ...namespace('color', design.colors),
      ...design.modes.light,
      ...overrides,
    };
    for (const [key, value] of Object.entries(values)) {
      values[key] = value.replace(
        /\{primitives\.([\w-]+)\.([\w-]+)\}/g,
        (ref, group, step) => {
          const raw = design.primitives[group]?.[step];
          if (!raw)
            throw new Error(
              'Unknown primitive ' + ref + ' in ' + name + ' ' + key,
            );
          return raw;
        },
      );
    }
    modes[name] = values;
  }
  const aliases: Tokens = {};
  for (const [alias, target] of Object.entries(design.deprecated)) {
    if (!(target in common || target in modes.light))
      throw new Error('Unknown alias target ' + target);
    aliases[alias] = 'var(--' + target + ')';
  }
  return { common, modes, aliases };
}

function block(selector: string, tokens: Tokens) {
  return (
    selector +
    ' {\n' +
    Object.entries(tokens)
      .map(([key, value]) => '  --' + key + ': ' + value + ';')
      .join('\n') +
    '\n}'
  );
}

export function generateTheme(design = readDesign()) {
  const { common, modes, aliases } = resolveTheme(design);
  // Rebind mode aliases inside nested theme previews on /design. Inherited
  // custom properties otherwise retain the ancestor's computed value.
  const colorAliases = Object.fromEntries(
    Object.entries(aliases).filter(
      ([key]) => design.deprecated[key] in modes.light,
    ),
  );
  return (
    [
      '/* Generated from DESIGN.md by pnpm ds:theme. Do not edit. */',
      block('@theme static', { ...common, ...modes.light, ...aliases }),
      ...Object.entries(design.pairings).map(([id, values]) =>
        block("[data-type-pairing='" + id + "']", values),
      ),
      ...Object.entries(modes).map(([id, values]) =>
        block(
          (id === 'light' ? ':root,\n' : '') + "[data-theme='" + id + "']",
          { ...values, ...colorAliases },
        ),
      ),
    ].join('\n\n') + '\n'
  );
}

export const themePath = 'src/styles/theme.generated.css';
export function themeOutputs(design = readDesign()) {
  return { [themePath]: generateTheme(design) };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  for (const [path, content] of Object.entries(themeOutputs())) {
    if (process.argv.includes('--check')) {
      if (readFileSync(path, 'utf8') !== content)
        throw new Error(path + ' is stale. Run pnpm ds:theme');
    } else writeFileSync(path, content);
  }
}
