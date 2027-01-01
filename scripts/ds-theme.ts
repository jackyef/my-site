import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';

type Tokens = Record<string, string>;
interface Design {
  policy: {
    tokenPrefixes: string[];
    deprecated: Record<string, string>;
    decorative: string;
    readable: string;
    artwork: string[];
  };
  componentDirectory: string;
  sharedComponents: string[];
  theme: Tokens;
  defaults: Tokens;
  pairings: Record<string, Tokens>;
  modes: Record<string, Tokens>;
}

export const output = 'src/styles/theme.generated.css';

export function readDesign(): Design {
  const document = readFileSync('DESIGN.md', 'utf8');
  const header = /^---\r?\n([\s\S]+?)\r?\n---\r?\n/.exec(document);
  if (!header) throw Error('DESIGN.md needs YAML front matter');
  return parse(header[1]);
}

function block(selector: string, tokens: Tokens) {
  const declarations = Object.entries(tokens).map(([token, value]) => {
    if (
      !/^--[\w-]+$/.test(token) ||
      typeof value !== 'string' ||
      !value.trim() ||
      /[{};]/.test(value)
    ) {
      throw Error(`Invalid declaration in ${selector} for ${token}`);
    }
    return `  ${token}: ${value};`;
  });
  return [selector + ' {', ...declarations, '}'].join('\n');
}

export function renderTheme({ theme, defaults, pairings, modes }: Design) {
  const keys = new Set(Object.values(modes).flatMap(Object.keys));
  const sections = [
    '/* Generated from DESIGN.md by pnpm ds:theme. Edit the source and regenerate. */',
    block('@theme', theme),
    block(':root', defaults),
  ];
  for (const [id, tokens] of Object.entries(pairings)) {
    sections.push(block(`[data-type-pairing='${id}']`, tokens));
  }
  for (const [id, tokens] of Object.entries(modes)) {
    for (const key of keys) {
      if (!Object.prototype.hasOwnProperty.call(tokens, key))
        throw Error(`DESIGN.md is missing ${key} in ${id}`);
    }
    sections.push(
      block(`${id === 'light' ? ':root, ' : ''}[data-theme='${id}']`, tokens),
    );
  }
  return sections.join('\n\n') + '\n';
}

if (import.meta.main) {
  const css = renderTheme(readDesign());
  if (process.argv.includes('--check')) {
    if (readFileSync(output, 'utf8') !== css)
      throw Error(`${output} is stale. Run pnpm ds:theme`);
  } else {
    writeFileSync(output, css);
  }
}
