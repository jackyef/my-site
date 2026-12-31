import { useState } from 'react';
import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote';
import { Flipped } from 'react-flip-toolkit';
import dynamic from 'next/dynamic';

import { Panel } from '@/components/common/Panel';
import { HorizontalDivider } from '@/components/common/Divider';
import { FunctionRenderer } from '@/components/FunctionRenderer';
import { Button } from '@/components/common/Button';
import type { Props as ProfileCardProps } from '@/components/FlipDemos/ProfileCard';
import type { Props as ProfileHeroProps } from '@/components/FlipDemos/ProfileHero';
import type { Props as ProfileCardToHeroProps } from '@/components/FlipDemos/ProfileCardToHero';
import type { Props as AudioPlayerProps } from '@/components/Audio/AudioPlayer';
import type { Props as GaplessAudioPlayerProps } from '@/components/Audio/GaplessAudioPlayer';
import { H1, H2, H3, H4, H5 } from '@/components/Typography/Heading';
import { withTocHighlighter } from '@/components/Blog/Post/hocs/withTocHighlighter';

import { cn } from '@/utils/styles/classNames';
import { getPlatformMetaKey } from '@/utils/keyboard';

import { Mark } from '../Mark';
import { Table } from '../Table';

import { Pre, PreCode } from './components/Pre';
import { Anchor } from './components/Anchor';

const mdxComponents = {
  a: Anchor,
  pre: Pre,
  'pre.code': PreCode,
  h1: H1,
  h2: withTocHighlighter(H2),
  h3: withTocHighlighter(H3),
  h4: H4,
  h5: H5,
  ClickableImage: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    return (
      <a
        href={props.src as string}
        target="_blank"
        rel="noopener noreferrer"
        className={cn('relative block w-full h-96 not-prose')}
      >
        <img
          loading="lazy"
          alt=""
          {...props}
          className={cn('object-contain')}
        />
      </a>
    );
  },
  Table,
  HorizontalDivider,
  Mark,
  Flipped,
  MetaKey: () => {
    return <FunctionRenderer renderer={getPlatformMetaKey} />;
  },

  /* Needed for some posts */
  Panel,
  Button,

  KanbanBoard: dynamic<any>(() =>
    import('@/components/FlipDemos/KanbanBoard').then((m) => m.KanbanBoard),
  ),

  ProfileCard: dynamic<ProfileCardProps>(() =>
    import('@/components/FlipDemos/ProfileCard').then((m) => m.ProfileCard),
  ),
  ProfileHero: dynamic<ProfileHeroProps>(() =>
    import('@/components/FlipDemos/ProfileHero').then((m) => m.ProfileHero),
  ),
  ProfileCardToHero: dynamic<ProfileCardToHeroProps>(() =>
    import('@/components/FlipDemos/ProfileCardToHero').then(
      (m) => m.ProfileCardToHero,
    ),
  ),

  AudioPlayer: dynamic<AudioPlayerProps>(() =>
    import('@/components/Audio').then((m) => m.AudioPlayer),
  ),
  GaplessAudioPlayer: dynamic<GaplessAudioPlayerProps>(() =>
    import('@/components/Audio').then((m) => m.GaplessAudioPlayer),
  ),
};

interface Props {
  mdxSource: MDXRemoteSerializeResult;
}

export const MDXProvider = ({ mdxSource }: Props) => {
  // Keep lazy hydration for server HTML. During client navigation the
  // excerpt must exist before the browser captures the destination.
  // Freeze this choice because lazy mode adds a wrapper around the MDX.
  const [lazy] = useState(
    () =>
      typeof document === 'undefined' ||
      !document.documentElement.hasAttribute('data-page-transition'),
  );

  return (
    <MDXRemote
      {...mdxSource}
      scope={{
        cn,
      }}
      // @ts-ignore
      components={mdxComponents}
      lazy={lazy}
    />
  );
};
