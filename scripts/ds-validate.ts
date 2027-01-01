import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import Color from 'colorjs.io';
import { readDesign, resolveTheme, themeOutputs } from './ds-theme.ts';
import type { ComponentMeta } from '../src/components/common/ComponentMeta.ts';

const hook = process.argv.includes('--hook');
const ci = process.argv.includes('--ci') || !!process.env.CI;
const init = process.argv.includes('--init');
const read = (path: string) => readFileSync(path, 'utf8');
const ui = (path: string) =>
  /^src\/.*\.(tsx?|jsx?|css|mdx)$/.test(path) &&
  !/(\.meta\.ts|\.generated\.(ts|css))$/.test(path);
const edited = hook
  ? relative(
      process.cwd(),
      JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path ?? '',
    )
  : '';
if (hook && !ui(edited)) process.exit(0);
const fail = () => process.exit(hook ? 2 : 1);
const design = readDesign();
for (const [path, content] of Object.entries(themeOutputs(design))) {
  if (!existsSync(path) || read(path) !== content) {
    console.error(path + ':1 theme-drift Run pnpm ds:theme');
    fail();
  }
}
if (hook && /\.tsx?$/.test(edited)) {
  const lint = spawnSync(
    'pnpm',
    ['exec', 'eslint', edited, '--prune-suppressions'],
    { encoding: 'utf8' },
  );
  if (lint.status !== 0) {
    console.error(lint.stdout, lint.stderr, lint.error ?? '');
    fail();
  }
}
const { common, modes } = resolveTheme(design);
const registry = new Map<string, ComponentMeta>();
const roots = [
  ...read('DESIGN.md').matchAll(/\]\((src\/[^)]+\.meta\.ts)\)/g),
].map((m) => m[1]);
if (!roots.length) throw Error('Missing component registry in DESIGN.md');
for (const file of roots) {
  const [meta] = Object.values(
    await import(pathToFileURL(resolve(file)).href),
  ) as ComponentMeta[];
  registry.set(meta.component, meta);
}
const dirs = new Set(
  roots.map((p) => p.split('/').slice(0, -2).join('/') + '/'),
);
const roles = new Set([...Object.keys(common), ...Object.keys(modes.light)]);
// The font loader supplies the face variables referenced by each pairing.
for (const values of [design.theme, ...Object.values(design.pairings)]) {
  for (const value of Object.values(values)) {
    for (const match of value.matchAll(/var\(--(font-[\w-]+)\)/g))
      roles.add(match[1]);
  }
}
const colors = new Map<string, Color>();
for (const mode of Object.values(modes))
  for (const [k, v] of Object.entries(mode)) {
    if (k.startsWith('color-') && !v.includes('var('))
      colors.set(k + '|' + v, new Color(v).to('oklch'));
  }
function advice(raw: string) {
  try {
    const color = new Color(raw).to('oklch');
    const exact = new Set<string>(),
      near = new Set<string>();
    for (const [id, other] of colors) {
      const key = id.split('|')[0];
      const [l, c, h] = color.coords.map(Number),
        [L, C, H] = other.coords.map(Number);
      if (Math.abs(color.alpha - other.alpha) > 0.001) continue;
      if (color.distance(other, 'oklab') < 0.00001) exact.add(key);
      if (
        Math.abs(l - L) <= 0.02 &&
        Math.abs(c - C) <= 0.02 &&
        (Math.max(c, C) < 0.02 || Math.abs(((h - H + 540) % 360) - 180) <= 10)
      )
        near.add(key);
    }
    const matches = exact.size ? exact : near;
    if (matches.size)
      return (
        (matches.size === 1 ? 'Use ' : 'Choose by job from ') +
        [...matches].map((k) => '--' + k).join(', ')
      );
  } catch {
    /* Relative colors require a browser context. */
  }
  return 'Choose a role from DESIGN.md';
}
const baselinePath = 'ds-baseline.json';
type Counts = Record<string, number>;
if (init && (ci || hook || existsSync(baselinePath)))
  throw Error('Cannot replace an existing baseline');
const previous: Counts = init ? {} : JSON.parse(read(baselinePath));
const next: Counts = {};
let failed = false;
const files = hook
  ? [edited]
  : readdirSync('src', { recursive: true })
      .map((f) => 'src/' + f)
      .filter(ui)
      .sort();
for (const file of files) {
  const source = read(file);
  const internal = [...dirs].some((d) => file.startsWith(d));
  function report(pos: number, rule: string, text: string, fix: string) {
    const key = JSON.stringify([file, rule, text]);
    next[key] = (next[key] ?? 0) + 1;
    if (!init && next[key] > (previous[key] ?? 0)) {
      failed = true;
      console.error(
        file +
          ':' +
          source.slice(0, pos).split('\n').length +
          ' ' +
          rule +
          ' ' +
          text +
          ' — ' +
          fix,
      );
    }
  }
  const scan = (input: string, pos: number) => {
    for (const match of input.matchAll(
      /(?:#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\([^()]+\))/gi,
    )) {
      if (input[match.index - 1] === '[' && !file.endsWith('.css')) continue;
      report(pos + match.index, 'raw-color', match[0], advice(match[0]));
    }
    for (const m of input.matchAll(/(?:var\(|-\()--([\w-]+)/g)) {
      const name = m[1];
      if (name.endsWith('-')) continue;
      if (Object.prototype.hasOwnProperty.call(design.deprecated, name))
        report(
          pos + m.index,
          'deprecated-token',
          '--' + name,
          'Use --' + design.deprecated[name],
        );
      else if (
        !roles.has(name) &&
        [...roles].some((k) => name.startsWith(k.split('-')[0] + '-'))
      )
        report(
          pos + m.index,
          'unknown-token',
          '--' + name,
          'Select a documented role from DESIGN.md',
        );
    }
  };
  if (file.endsWith('.css') || file.endsWith('.mdx')) {
    scan(
      source.replace(/\/\*[\s\S]*?\*\/|```[\s\S]*?```/g, (m) =>
        ' '.repeat(m.length),
      ),
      0,
    );
    continue;
  }
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const local = new Map<string, ComponentMeta>(),
    counts = new Map<string, number>();
  for (const stmt of tree.statements) {
    if (
      !ts.isImportDeclaration(stmt) ||
      !ts.isStringLiteral(stmt.moduleSpecifier)
    )
      continue;
    const name = stmt.moduleSpecifier.text;
    const path = name.startsWith('.')
      ? relative(process.cwd(), resolve(file, '..', name))
      : name.replace(/^@\//, 'src/');
    if (![...dirs].some((d) => path.startsWith(d))) continue;
    const imports = stmt.importClause?.namedBindings;
    if (imports && ts.isNamedImports(imports))
      for (const e of imports.elements) {
        const meta = registry.get((e.propertyName ?? e.name).text);
        if (meta) local.set(e.name.text, meta);
      }
  }
  function visit(n: ts.Node) {
    if (
      ts.isStringLiteralLike(n) ||
      ts.isTemplateHead(n) ||
      ts.isTemplateMiddleOrTemplateTail(n)
    )
      scan(n.getText(tree), n.getStart(tree));
    if (
      !internal &&
      (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n))
    ) {
      const name = n.tagName.getText(tree);
      for (const meta of registry.values())
        if (meta.replaces.includes(name))
          report(
            n.getStart(tree),
            'raw-element',
            n.getText(tree),
            'Use ' + meta.component + '. ' + meta.usage,
          );
      const meta = local.get(name);
      if (meta) {
        const { maxLabelChars, maxPerView } = meta.limits;
        if (maxLabelChars && ts.isJsxElement(n.parent))
          for (const child of n.parent.children)
            if (ts.isJsxText(child) && child.text.trim().length > maxLabelChars)
              report(
                child.getStart(tree),
                'label-length',
                child.text.trim(),
                'Shorten to ' + maxLabelChars + ' characters',
              );
        for (const attr of n.attributes.properties) {
          if (!ts.isJsxAttribute(attr) || !attr.initializer) continue;
          const key = attr.name.getText(tree),
            value = ts.isJsxExpression(attr.initializer)
              ? attr.initializer.expression
              : attr.initializer;
          if (!value) continue;
          const issue = (rule: string) =>
            report(
              attr.getStart(tree),
              rule,
              attr.getText(tree),
              meta.usage + ' Move layout to a wrapper or use ' + meta.example,
            );
          if (
            maxPerView &&
            key === maxPerView.prop &&
            ts.isStringLiteralLike(value) &&
            value.text === maxPerView.value
          ) {
            const count = (counts.get(meta.component) ?? 0) + 1;
            counts.set(meta.component, count);
            if (count > maxPerView.max)
              report(
                n.getStart(tree),
                'component-limit',
                n.getText(tree),
                'Use at most ' +
                  maxPerView.max +
                  ' ' +
                  maxPerView.value +
                  ' ' +
                  meta.component +
                  ' per file',
              );
          }
          if (
            key === 'style' &&
            meta.allowedStyles &&
            ts.isObjectLiteralExpression(value)
          ) {
            for (const prop of value.properties)
              if (
                prop.name &&
                !meta.allowedStyles.some(
                  (k) => k === prop.name?.getText(tree).replace(/['"]/g, ''),
                )
              )
                issue('style-contract');
          }
          if (
            key === 'className' &&
            meta.allowedClasses &&
            ts.isStringLiteralLike(value) &&
            value.text
              .split(/\s+/)
              .some(
                (c) =>
                  !meta.allowedClasses!.some((pattern) =>
                    new RegExp(pattern).test(c),
                  ),
              )
          )
            issue('class-contract');
        }
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(tree);
}
for (const [key, count] of Object.entries(previous)) {
  const [file, rule] = JSON.parse(key);
  if (hook && file !== edited) next[key] = count;
  else if (ci && count > (next[key] ?? 0)) {
    failed = true;
    console.error(
      file + ':1 ' + rule + ' stale baseline. Run pnpm ds:validate',
    );
  }
}
if (failed) fail();
if (!ci) {
  const output =
    JSON.stringify(
      Object.fromEntries(
        Object.entries(next).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
      ),
      null,
      2,
    ) + '\n';
  if (init || read(baselinePath) !== output)
    writeFileSync(baselinePath, output);
}
