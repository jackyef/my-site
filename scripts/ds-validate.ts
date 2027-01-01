import { spawnSync } from 'node:child_process';
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, matchesGlob, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import Color from 'colorjs.io';
import ts from 'typescript';
import type { ComponentMeta } from '../src/components/common/component-meta.ts';
import { readDesign, renderTheme, output } from './ds-theme.ts';

const read = (path: string) => readFileSync(path, 'utf8');
const hook = process.argv.includes('--hook');
const ci = Boolean(process.env.CI) || process.argv.includes('--ci');
function editedFiles(): string[] {
  const { cwd, tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
  const paths: string[] = input.file_path
    ? [input.file_path]
    : Array.from(
        String(input.command).matchAll(
          /^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm,
        ),
        (m) => m[1],
      );
  return [
    ...new Set(
      paths.map((file) =>
        relative(process.cwd(), resolve(cwd ?? process.cwd(), file)),
      ),
    ),
  ].filter((file) => /^src\/.*\.(tsx?|css)$/.test(file) && existsSync(file));
}
const edits = hook ? editedFiles() : [];
if (hook && !edits.length) process.exit(0);
if (hook) {
  process.on('uncaughtException', (error) => {
    console.error(error.message);
    process.exitCode = 2;
  });
}
const design = readDesign();
const { policy, componentDirectory: folder } = design;
if (read(output) !== renderTheme(design))
  throw Error(output + ':1 theme-drift Run pnpm ds:theme');
const registry = new Map<string, ComponentMeta>();
for (const file of globSync(folder + '/**/*.meta.ts')) {
  const [meta] = Object.values(
    await import(pathToFileURL(file).href),
  ) as ComponentMeta[];
  if (registry.has(meta.component))
    throw Error('Duplicate metadata in ' + file);
  registry.set(meta.component, meta);
  if (!read(meta.source).replace(/\s+/g, ' ').includes(meta.example))
    throw Error(
      file + ':1 stale-example Update the example from ' + meta.source,
    );
}
if (
  [...registry.keys()].sort().join() !== design.sharedComponents.sort().join()
)
  throw Error(
    'DESIGN.md:1 metadata Match sharedComponents to the .meta.ts files',
  );
const tokens = new Set(
  [
    design.theme,
    design.defaults,
    ...Object.values(design.pairings),
    ...Object.values(design.modes),
  ].flatMap(Object.keys),
);
const palette = Object.values(design.modes).flatMap((mode) =>
  Object.entries(mode).flatMap(([name, value]) => {
    try {
      return [{ name, color: new Color(value).to('oklch') }];
    } catch {
      return [];
    }
  }),
);
function suggest(value: string) {
  try {
    const c = new Color(value).to('oklch');
    const nearby = palette.filter(
      ({ color: b }) =>
        Math.abs(c.alpha - b.alpha) < 0.001 &&
        Math.abs(c.l! - b.l!) <= 0.02 &&
        Math.abs(c.c! - b.c!) <= 0.02 &&
        ((c.c! < 0.02 && b.c! < 0.02) ||
          Math.abs(((c.h! - b.h! + 540) % 360) - 180) <= 10),
    );
    const exact = nearby.filter(({ color }) => c.deltaEOK(color) < 0.00001);
    const names = [
      ...new Set((exact.length ? exact : nearby).map((x) => x.name)),
    ];
    if (names.length === 1) return 'Use var(' + names[0] + ')';
    if (names.length) return 'Choose by job from ' + names.join(', ');
  } catch {}
  return 'Choose a role from DESIGN.md';
}
const baselinePath = 'ds-baseline.json';
type Counts = Record<string, number>;
const old: Counts = JSON.parse(read(baselinePath));
const counts: Counts = {};
let failed = false;
const diagnostics = new Set<string>();
function report(
  file: string,
  line: number,
  rule: string,
  text: string,
  message: string,
  warn = false,
  track = true,
) {
  const key = JSON.stringify([file, rule, text]);
  if (track) {
    counts[key] = (counts[key] ?? 0) + 1;
    if (counts[key] <= (old[key] ?? 0)) return;
  }
  if (!warn) failed = true;
  const msg =
    file + ':' + line + ' ' + (warn ? 'warning ' : '') + rule + ' ' + message;
  if (!diagnostics.has(msg)) console.error(msg);
  diagnostics.add(msg);
}

// Use the CLI so existing ESLint suppressions and unrelated rules keep their semantics.
const linted = new Set<string>();
const lintTargets = hook ? edits.filter((f) => /\.tsx?$/.test(f)) : ['src'];
if (lintTargets.length) {
  const cli = join(
    dirname(createRequire(import.meta.url).resolve('eslint/package.json')),
    'bin/eslint.js',
  );
  const args = [cli, ...lintTargets, '-f', 'json'];
  if (hook && !ci) args.push('--prune-suppressions');
  const result = spawnSync(process.execPath, args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error || ![0, 1].includes(result.status ?? 2))
    throw result.error ?? Error(result.stderr);
  if (result.status) failed = true;
  for (const item of JSON.parse(result.stdout)) {
    const file = relative(process.cwd(), item.filePath);
    for (const m of [...item.messages, ...item.suppressedMessages]) {
      const line = m.line ?? 1;
      const rule = m.ruleId ?? 'eslint';
      if (rule === 'shadcn/no-raw-colors') linted.add(file + ':' + line);
      if (m.suppressions) continue;
      const advisory =
        rule === 'shadcn/no-arbitrary-values' && m.severity === 1;
      report(
        file,
        line,
        rule,
        m.message.match(/^"([^"]+)"/)?.[1] ?? m.message,
        m.message,
        m.severity === 1,
        advisory,
      );
    }
  }
}

const files = hook ? edits : globSync('src/**/*.{tsx,ts,css}');
for (const file of files) {
  if (file === output || file.endsWith('.meta.ts')) continue;
  const source = read(file);
  const art = policy.artwork.some((g) => matchesGlob(file, g));
  const css = file.endsWith('.css');
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const lineAt = (index: number) =>
    tree.getLineAndCharacterOfPosition(index).line + 1;
  const common = file.startsWith(folder + '/');
  function inspect(text: string, start: number, readable = false) {
    for (const m of text.matchAll(/--[\w-]+/g)) {
      const token = m[0],
        line = lineAt(start + m.index!);
      if (policy.deprecated[token])
        report(
          file,
          line,
          'deprecated',
          token,
          token + ' → ' + policy.deprecated[token],
        );
      else if (
        policy.tokenPrefixes.some(
          (p) => token.startsWith(p) && token.length > p.length,
        ) &&
        !tokens.has(token)
      )
        report(
          file,
          line,
          'unknown-token',
          token,
          token + ' is missing from DESIGN.md',
        );
      if (
        token === policy.decorative &&
        (readable || text.includes('placeholder:text-'))
      )
        report(
          file,
          line,
          'decorative-text',
          token,
          'Use ' + policy.readable + ' for readable text',
        );
    }
    for (const m of text.matchAll(/\bdark:[^\s"'`]+/g))
      report(
        file,
        lineAt(start + m.index!),
        'theme-override',
        m[0],
        'Use a role that resolves in every mode instead of ' + m[0],
      );
    if (art) return;
    for (const m of text.matchAll(
      /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})\b|\b(?:rgba?|hsla?|oklch|oklab)\([^()]+\)/gi,
    )) {
      const line = lineAt(start + m.index!);
      if (!linted.has(file + ':' + line))
        report(file, line, 'raw-color', m[0], m[0] + ' ' + suggest(m[0]));
    }
  }
  if (css) {
    inspect(
      source.replace(/\/\*[\s\S]*?\*\//g, (x) => x.replace(/[^\n]/g, ' ')),
      0,
    );
    continue;
  }
  const imports = new Map<string, ComponentMeta>();
  for (const node of tree.statements) {
    if (
      !ts.isImportDeclaration(node) ||
      !ts.isStringLiteral(node.moduleSpecifier)
    )
      continue;
    const path = node.moduleSpecifier.text.replace(/^@\//, 'src/');
    const resolved = path.startsWith('.') ? join(dirname(file), path) : path;
    if (!resolved.startsWith(folder + '/')) continue;
    const bindings = node.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings))
      for (const el of bindings.elements) {
        const meta = registry.get((el.propertyName ?? el.name).text);
        if (meta) imports.set(el.name.text, meta);
      }
  }
  const seen = new Map<string, number>();
  function visit(node: ts.Node) {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      const text = node.getText(tree);
      if (
        /--|dark:/.test(text) ||
        ts.isPropertyAssignment(node.parent) ||
        ts.isJsxAttribute(node.parent) ||
        /^(?:['"`])(?:#|(?:rgba?|hsla?|oklch|oklab)\()/.test(text)
      ) {
        const owner = ts.findAncestor(node, ts.isJsxOpeningElement);
        const visible =
          owner &&
          ts.isJsxOpeningElement(owner) &&
          ts.isJsxElement(owner.parent) &&
          owner.parent.children.some(
            (c) =>
              ts.isJsxText(c) &&
              /[\p{L}\p{N}]/u.test(c.text.replace(/&\w+;/g, '')),
          ) &&
          !owner.attributes.getText().includes('aria-hidden="true"');
        inspect(text, node.getStart(), !!visible && text.includes('text-'));
      }
    }
    if (
      !common &&
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))
    ) {
      const tag = node.tagName.getText();
      const line = lineAt(node.getStart());
      for (const m of registry.values())
        if (m.replaces.includes(tag))
          report(
            file,
            line,
            'raw-element',
            tag,
            'Use ' + m.component + ' instead of ' + tag,
          );
      if (!art) {
        const classes = node.attributes.properties.find(
          (a) => ts.isJsxAttribute(a) && a.name.getText() === 'className',
        );
        if (
          classes &&
          ts.isJsxAttribute(classes) &&
          classes.initializer &&
          ts.isStringLiteral(classes.initializer)
        ) {
          const value = classes.initializer.text;
          for (const m of registry.values()) {
            const hint = m.reviewPattern;
            if (
              hint &&
              hint.tags.includes(tag) &&
              hint.all.every((pattern) => new RegExp(pattern).test(value))
            ) {
              report(
                file,
                line,
                'component-choice',
                value,
                'Consider ' + m.component + '. ' + hint.reason,
                true,
              );
            }
          }
        }
      }
      const meta = imports.get(tag);
      if (meta) {
        const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
        const attr = (key: string) =>
          attrs.find((a) => a.name.getText() === key)?.initializer;
        const literal = (key: string) => {
          const v = attr(key);
          const value = v && ts.isJsxExpression(v) ? v.expression : v;
          return value && ts.isStringLiteralLike(value)
            ? value.text
            : undefined;
        };
        const issue = (rule: string, text: string, msg: string, warn = false) =>
          report(file, line, rule, text, meta.component + ' ' + msg, warn);
        if (literal('color') === policy.decorative.replace('--color-', ''))
          issue(
            'decorative-text',
            policy.decorative,
            'Use ' + policy.readable + ' for readable text',
          );
        const style = attr('style');
        if (style && meta.allowedStyles && ts.isJsxExpression(style)) {
          const obj = style.expression;
          if (obj && ts.isObjectLiteralExpression(obj)) {
            for (const prop of obj.properties) {
              const key =
                prop.name?.getText().replace(/['"]/g, '') ?? prop.getText();
              if (!meta.allowedStyles.includes(key))
                issue(
                  'style',
                  key,
                  'owns ' + key + '. Use a variant or layout wrapper.',
                );
            }
          } else
            issue(
              'style',
              style.getText(),
              'Use an explicit layout style object.',
            );
        }
        if (meta.allowedClasses)
          for (const name of literal('className')?.split(/\s+/) ?? [])
            if (!meta.allowedClasses.includes(name))
              issue(
                'class',
                name,
                'Move ' + name + ' to a wrapper or use a variant.',
              );
        const max = meta.limits.maxLabelChars;
        if (max && ts.isJsxElement(node.parent))
          for (const child of node.parent.children)
            if (ts.isJsxText(child) && child.text.trim().length > max)
              issue(
                'label',
                child.text,
                'Shorten the label to ' + max + ' characters.',
              );
        const limit = meta.limits.maxPerView ?? meta.reviewPerFile;
        if (
          limit &&
          (literal(limit.prop) ??
            (!attr(limit.prop)
              ? meta.reviewPerFile?.defaultValue
              : undefined)) === limit.value
        ) {
          const n = (seen.get(meta.component) ?? 0) + 1;
          seen.set(meta.component, n);
          if (n > limit.max)
            issue(
              'action-group',
              node.getText(),
              'Review ' +
                limit.value +
                ' actions. Keep ' +
                limit.max +
                ' per ' +
                (meta.limits.maxPerView ? 'file' : 'independent group') +
                '.',
              !meta.limits.maxPerView,
            );
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
}
const next: Counts = {};
for (const [key, count] of Object.entries(old)) {
  const [file, rule] = JSON.parse(key);
  if (hook && !edits.includes(file)) {
    next[key] = count;
    continue;
  }
  if (ci && (counts[key] ?? 0) < count)
    report(
      file,
      1,
      'stale-baseline',
      key,
      'Run pnpm lint to prune ' + rule,
      false,
      false,
    );
  if (counts[key]) next[key] = Math.min(count, counts[key]);
}
if (!failed && !ci && JSON.stringify(next) !== JSON.stringify(old))
  writeFileSync(baselinePath, JSON.stringify(next, null, 2) + '\n');
process.exitCode = failed ? (hook ? 2 : 1) : 0;
