import { ExternalLinkIcon } from 'lucide-react';
import Image from 'next/image';

import { cn } from '@/utils/styles/classNames';

type ExternalMediaProps = {
  href: string;
  imgSrc: string;
  title: string;
};

export const ExternalMediaList = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <section className="pt-4">
      <h3 className="text-(--color-ink) font-bold mb-4">Featured</h3>
      <div className="space-x-2">{children}</div>
    </section>
  );
};

function isOptimizableSrc(src: string) {
  if (src.startsWith('/')) return true;

  try {
    const url = new URL(src);
    const { hostname } = url;
    return (
      url.protocol === 'https:' &&
      (hostname === 'avatars.githubusercontent.com' ||
        hostname === 'miro.medium.com' ||
        hostname === 'vercel.app' ||
        hostname.endsWith('.vercel.app'))
    );
  } catch {
    return false;
  }
}

export const ExternalMedia = ({ href, imgSrc, title }: ExternalMediaProps) => {
  return (
    <a
      className="inline-block relative overflow-hidden rounded-lg isolate w-24 aspect-video group"
      href={href}
      title={title}
      aria-label={`${title} (opens in new tab)`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity',
          'bg-gradient-to-t from-black/50',
          'flex items-center justify-center text-white',
          'duration-300 group-hover:duration-200 z-20',
        )}
      >
        <ExternalLinkIcon />
      </div>
      {isOptimizableSrc(imgSrc) ? (
        <Image
          className="z-10 block rounded-lg object-cover transition-transform duration-500 group-hover:scale-[1.2]"
          src={imgSrc}
          alt={title}
          fill
          sizes="96px"
        />
      ) : (
        <img
          className="z-10 block rounded-lg w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.2]"
          src={imgSrc}
          alt={title}
          loading="lazy"
        />
      )}
    </a>
  );
};
