import {
  Popover,
  PopoverButton,
  PopoverGroup,
  PopoverPanel,
} from '@headlessui/react';
import {
  ArrowLeftIcon,
  BookmarkIcon,
  ListIcon,
  MinusIcon,
  PlusIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useState, useLayoutEffect, type RefObject } from 'react';

import { settings } from '@/blog/readingSettings';
import type { Post } from '@/blog/types';
import { FontSwitcher } from '@/components/layout/FontSwitcher';
import { SectionLabel } from '@/components/common/SectionLabel';

import { useFontPairing } from '@/hooks/useFontPairing';

import { TableOfContents } from './TableOfContents';
import { useReadingProgress } from './useReadingProgress';

const control =
  'reader-key inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 cursor-pointer text-(--color-content-secondary) hover:bg-(--color-surface-hover) data-open:bg-(--color-surface-selected) disabled:opacity-40';
const panel =
  'control-menu absolute top-full mt-2 shadow-(--shadow-overlay) max-h-[65dvh] overflow-y-auto overscroll-contain';

function ReadingSettings() {
  const { pairing, setPairing } = useFontPairing();
  const [values, setValues] = useState({ size: 2, spacing: 2 });
  useLayoutEffect(() => {
    const next = { size: 2, spacing: 2 };
    for (const { key, options, initial } of settings) {
      const value = document.documentElement.style.getPropertyValue(
        '--reading-' + key,
      );
      const index = options.findIndex((option) => option === value);
      next[key] = index < 0 ? initial : index;
    }
    setValues(next);
  }, []);
  return (
    <Popover className="relative">
      <PopoverButton
        className={control}
        aria-label="Reading preferences"
        title="Reading preferences"
      >
        <span className="font-serif text-[19px] font-semibold">Aa</span>
      </PopoverButton>
      <PopoverPanel
        className={panel + ' right-0 w-[min(280px,calc(100vw-32px))] p-4'}
      >
        <SectionLabel className="mb-3">Reading preferences</SectionLabel>
        <FontSwitcher
          pairing={pairing}
          onPairingChange={setPairing}
          anchor="bottom end"
          className="w-full min-h-11 mb-2"
        />
        {settings.map(({ label, key, options }) => {
          const index = values[key];
          function change(i: number) {
            setValues({ ...values, [key]: i });
            document.documentElement.style.setProperty(
              '--reading-' + key,
              options[i],
            );
            try {
              localStorage.setItem('reading-' + key, options[i]);
            } catch {
              /* Session only. */
            }
          }
          return (
            <div className="flex items-center justify-between" key={key}>
              <span>{label}</span>
              <div className="flex items-center">
                <button
                  className={control}
                  disabled={!index}
                  aria-label={'Decrease ' + label.toLowerCase()}
                  onClick={() => change(index - 1)}
                >
                  <MinusIcon size={15} />
                </button>
                <output className="w-11 text-center tabular-nums">
                  {options[index]}
                </output>
                <button
                  className={control}
                  disabled={index === options.length - 1}
                  aria-label={'Increase ' + label.toLowerCase()}
                  onClick={() => change(index + 1)}
                >
                  <PlusIcon size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </PopoverPanel>
    </Popover>
  );
}

export function ReaderBar({
  post,
  activeSlug,
  prose,
}: {
  post: Post;
  activeSlug: string | null;
  prose: RefObject<HTMLDivElement | null>;
}) {
  const { progress, saved, resume } = useReadingProgress(post.link, prose);
  return (
    <div className="sticky top-0 z-(--z-sticky) shrink-0 bg-(--color-surface-page) border-b border-(--color-border) print:hidden">
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuenow={progress}
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-(--color-accent)"
        style={{ transform: 'scaleX(' + progress / 100 + ')' }}
      />
      <PopoverGroup className="relative mx-auto max-w-[1040px] flex items-center h-12 gap-1 px-3 md:px-11 text-[13px]">
        <Link className={control} href="/blog" aria-label="All writings">
          <ArrowLeftIcon size={15} />
          <span className="hidden sm:inline">All writings</span>
        </Link>
        {post.headings.length > 0 && (
          <Popover className="min-[1192px]:hidden">
            <PopoverButton className={control} aria-label="Table of contents">
              <ListIcon size={16} />
              <span className={saved ? 'hidden sm:inline' : ''}>Contents</span>
            </PopoverButton>
            <PopoverPanel
              className={
                panel + ' left-3 md:left-11 w-[min(340px,calc(100vw-24px))] p-4'
              }
            >
              {({ close }) => (
                <TableOfContents
                  headings={post.headings}
                  activeSlug={activeSlug}
                  onNavigate={() => close()}
                />
              )}
            </PopoverPanel>
          </Popover>
        )}
        <div className="flex-1" />
        {saved ? (
          <button
            className={control + ' text-(--color-accent-text)'}
            onClick={resume}
          >
            <BookmarkIcon size={14} />
            Resume {Math.round(saved * 100)}%
          </button>
        ) : (
          <span className="tabular-nums text-(--color-content-tertiary) px-1">
            {progress}%
          </span>
        )}
        <ReadingSettings />
      </PopoverGroup>
    </div>
  );
}
