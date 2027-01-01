import copy from 'clipboard-copy';
import { CopyIcon } from 'lucide-react';

import { Heading } from '@/components/common/Heading';
import { SectionLabel } from '@/components/common/SectionLabel';
import { Text } from '@/components/common/Text';
import { highlight } from '@/components/common/CodeHighlight';
import { toast } from '@/lib/toast';
import type { SnippetLanguage } from '@/lib/prism';

import { cn } from '@/utils/styles/classNames';

import { SECTIONS, type SectionId } from './constants';

export async function copyWithFeedback(
  value: string,
  message = `Copied ${value}`,
) {
  try {
    await copy(value);
    toast({ text: message });
  } catch {
    toast({ text: 'Couldn’t copy to the clipboard.' });
  }
}

/** A top-level band of the page. The `id` is what SectionTabs scroll-spies on. */
export function Section({
  id,
  title,
  intro,
  children,
}: {
  id: SectionId;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 pt-12 first:pt-0">
      <SectionLabel className="mb-[10px] text-(--color-accent-text)">
        {String(
          SECTIONS.findIndex((section) => section.id === id) + 1,
        ).padStart(2, '0')}{' '}
        / {String(SECTIONS.length).padStart(2, '0')}
      </SectionLabel>
      <Heading level={2} className="mb-3">
        {title}
      </Heading>
      {intro && (
        <Text variant="body" color="ink-2" className="max-w-[62ch] mb-6">
          {intro}
        </Text>
      )}
      <div className="space-y-10">{children}</div>
    </section>
  );
}

/** A titled block inside a Section. */
export function Block({
  title,
  description,
  aside,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-1">
        <Heading level={4} as="h3">
          {title}
        </Heading>
        {aside}
      </div>
      {description && (
        <Text variant="body-sm" color="ink-3" className="max-w-[68ch] mb-4">
          {description}
        </Text>
      )}
      {children}
    </div>
  );
}

/**
 * A token name that copies itself.
 *
 * Reserved for strings you would paste verbatim — the custom properties and the
 * utility class names. Anything that only reads as a label (a JSX fragment, a
 * prop signature) is plain `<code>` instead: a button that hands back half an
 * element is chrome, not a tool, and the Usage tabs already carry complete
 * snippets.
 *
 * Carries a dotted underline at rest, since a chip that only reveals itself on
 * hover is one nobody discovers.
 */
export function CopyChip({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => copyWithFeedback(value)}
      title={`Copy ${value}`}
      className={cn(
        'group/copy inline-flex items-center gap-[5px] cursor-pointer',
        // These sit in dense token tables where a 21px row is right under a
        // cursor; on touch the same row is a coin toss. Coarse pointers get
        // the padding, fine ones keep the density.
        'font-mono text-[12px] leading-none px-[6px] py-[4px] pointer-coarse:py-[16px] rounded-md',
        'border border-transparent bg-transparent text-(--color-content-tertiary)',
        'decoration-dotted underline underline-offset-[3px] decoration-(--color-content-decorative)',
        'transition-[background,border-color,color] duration-[130ms]',
        'hover:border-(--color-border) hover:bg-(--color-surface-hover) hover:text-(--color-content-secondary)',
        'hover:no-underline',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus-ring)',
        className,
      )}
    >
      {label ?? value}
      <CopyIcon
        size={10}
        aria-hidden="true"
        className="shrink-0 opacity-0 -ml-[3px] transition-opacity duration-[130ms] group-hover/copy:opacity-70"
      />
    </button>
  );
}

/**
 * Copyable code sample, highlighted by the same tokenizer and the same
 * `--code-*` palette as the blog's build-time code blocks. Copying yields the
 * original source, not the rendered markup.
 */
export function Snippet({
  code,
  lang = 'tsx',
  className,
}: {
  code: string;
  lang?: SnippetLanguage;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative group rounded-2xl shadow-inset bg-(--code-bg) overflow-hidden',
        className,
      )}
    >
      <div className="flex items-center justify-between pl-4 pr-1 border-b border-(--color-border)">
        <span className="text-[11px] uppercase font-mono text-(--code-base)">
          {lang}
        </span>
        <button
          type="button"
          onClick={() => copyWithFeedback(code, 'Snippet copied')}
          aria-label="Copy snippet"
          className="inline-flex items-center gap-1.5 px-3 min-h-9 pointer-coarse:min-h-11 text-xs rounded-md text-(--code-base) hover:underline cursor-pointer"
        >
          <CopyIcon size={13} aria-hidden />
          Copy
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 m-0">
        <code className="font-mono text-[12px] leading-[1.65] text-(--code-base) whitespace-pre">
          {highlight(code, lang)}
        </code>
      </pre>
    </div>
  );
}

export interface PropRow {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export function PropTable({ rows }: { rows: PropRow[] }) {
  return (
    <div className="overflow-x-auto">
      <dl className="lg:hidden divide-y divide-(--color-border)">
        {rows.map((row) => (
          <div key={row.name} className="py-3">
            <dt className="font-mono text-sm font-semibold text-(--color-content-primary)">
              {row.name}
            </dt>
            <dd className="mt-1 text-[13px] text-(--color-content-secondary)">
              <code className="block text-xs text-(--color-accent-text) [overflow-wrap:anywhere] mb-1">
                {row.type}
              </code>
              {row.description}
              {row.defaultValue && (
                <span className="block text-(--color-content-tertiary) mt-1">
                  Default <code>{row.defaultValue}</code>
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <table className="hidden lg:table w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-(--color-border)">
            {['Prop', 'Type', 'Default', 'Notes'].map((h) => (
              <th
                key={h}
                scope="col"
                className="py-2 pr-4 text-[11px] font-semibold tracking-[0.08em] uppercase text-(--color-content-tertiary) whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.name}
              className="border-b border-(--color-border) last:border-0 align-top"
            >
              <td className="py-2 pr-4 font-mono text-[12px] text-(--color-content-secondary) whitespace-nowrap">
                {row.name}
              </td>
              <td className="py-2 pr-4 font-mono text-[11px] text-(--color-accent-text) min-w-[140px]">
                {row.type}
              </td>
              <td className="py-2 pr-4 font-mono text-[11px] text-(--color-content-tertiary) whitespace-nowrap">
                {row.defaultValue ?? '—'}
              </td>
              <td className="py-2 text-[12px] leading-[1.5] text-(--color-content-tertiary) min-w-[200px]">
                {row.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
