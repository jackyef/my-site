import { ArrowRightIcon, CheckIcon, LinkIcon, ShareIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import type { Post } from '@/blog/types';
import { Button } from '@/components/common/Button';
import { SectionLabel } from '@/components/common/SectionLabel';

import { PostRow } from '../PostRow';

const action =
  'inline-flex items-center justify-center gap-2 rounded-lg min-h-11 px-3 cursor-pointer text-[13px] font-medium text-(--color-accent-text) hover:bg-(--color-surface-hover)';

export function ArticleFooter({ post }: { post: Post }) {
  const [nativeShare, setNativeShare] = useState(false);
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = 'https://jackyef.com' + post.link;
  useEffect(() => setNativeShare(typeof navigator.share === 'function'), []);
  useEffect(() => {
    if (status !== 'copied') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  async function share() {
    try {
      await navigator.share({ title: post.metadata.title, url });
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError'))
        setStatus('manual');
    }
  }

  return (
    <footer className="mt-8 border-t border-(--color-border) pt-3 print:hidden">
      <div className="flex items-center flex-wrap gap-3">
        <Button
          variant="secondary"
          size="sm"
          aria-label={status === 'copied' ? 'Copied' : 'Copy link'}
          onClick={copy}
        >
          {status === 'copied' ? (
            <CheckIcon size={15} className="copy-confirmation" aria-hidden />
          ) : (
            <LinkIcon size={15} aria-hidden />
          )}
          <span aria-live="polite">
            {status === 'copied' ? 'Copied' : 'Copy link'}
          </span>
        </Button>
        {nativeShare && (
          <Button
            variant="secondary"
            size="sm"
            aria-label="Share"
            onClick={share}
          >
            <ShareIcon size={15} />
            Share
          </Button>
        )}
        <Link className={action + ' ml-auto'} href="/blog">
          All writings <ArrowRightIcon size={15} />
        </Link>
      </div>
      {status === 'manual' && (
        <label className="block text-sm">
          Copy this link
          <input
            className="mt-2 block w-full p-3 bg-surface-hover shadow-inset rounded-xl text-base"
            readOnly
            value={url}
            onFocus={(event) => event.target.select()}
          />
        </label>
      )}
      {post.related?.length ? (
        <section className="mt-10">
          <SectionLabel as="h2" className="mb-2">
            Read next
          </SectionLabel>
          {post.related.map((item) => (
            <PostRow key={item.link} item={item} />
          ))}
        </section>
      ) : null}
    </footer>
  );
}
