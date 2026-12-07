import React from 'react';
import dynamic from 'next/dynamic';

import { Card } from '@/components/common/Card';
import { SectionLabel } from '@/components/common/SectionLabel';
import { StatusDot } from '@/components/common/StatusDot';
import { TypewriterText } from '@/components/common/TypewriterText';
import { IOWrapper } from '@/components/IntersectionObserver/Wrapper';
import { SOCIALS } from '@/constants/socials';

import { cn } from '@/utils/styles/classNames';

import { ChessWidgetSkeleton } from './ChessWidgetSkeleton';

const ChessWidget = dynamic(
  () => import('./ChessWidget').then((m) => m.ChessWidget),
  { ssr: false, loading: () => <ChessWidgetSkeleton /> },
);

interface WidgetProps {
  label: string;
  children: React.ReactNode;
  span?: 1 | 2 | 3;
  mobileFullWidth?: boolean;
}

function Widget({ label, children, span = 1, mobileFullWidth }: WidgetProps) {
  const gridClass = cn(
    span === 3 ? 'widget-full' : '',
    mobileFullWidth ? 'widget-mobile-full' : '',
    span === 2 && !mobileFullWidth ? 'col-span-2' : '',
  );

  return (
    <Card hover className={cn('px-[16px] py-[14px] cursor-default', gridClass)}>
      <SectionLabel className="mb-2">{label}</SectionLabel>
      {children}
    </Card>
  );
}

function WidgetValue({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-serif text-[20px] font-semibold text-(--color-ink) leading-[1.2] mb-[3px]">
      {children}
    </div>
  );
}

function WidgetSub({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('text-[13px] text-(--color-ink-3)', className)}>
      {children}
    </div>
  );
}

const NOW_ITEMS = [
  { emoji: '♟️', text: 'Chasing 2,000 rating' },
  { emoji: '🦵', text: 'Recovering from knee injury' },
  { emoji: '🏀', text: 'Working on jump shots and getting crafty' },
  { emoji: '💭', text: 'Contemplating getting a Steam Deck' },
  { emoji: '🧪', text: 'Experimenting with AI-assisted workflows' },
];

function NowWidget() {
  return (
    <Widget label="Now" span={2}>
      <ul className="space-y-2 mt-1">
        {NOW_ITEMS.map((item) => (
          <li
            key={item.text}
            className="flex items-start gap-2 text-[14px] text-(--color-ink-2)"
          >
            <span className="text-[16px] leading-[1.4] shrink-0">
              {item.emoji}
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

export type BlogStats = {
  postCount: number;
};

function AboutWidget({ blogStats }: { blogStats: BlogStats }) {
  return (
    <Card
      hover
      className="px-[16px] py-[14px] cursor-default widget-mobile-full md:row-span-2 self-start"
    >
      <SectionLabel className="mb-3">Writing</SectionLabel>
      <div className="font-serif text-[56px] font-bold text-(--color-ink) leading-none">
        {blogStats.postCount}
      </div>
      <div className="text-[13px] text-(--color-ink-3) mt-1">
        writings total
      </div>
      <a
        href="/blog"
        className="inline-block mt-2 py-1 pointer-coarse:py-3 text-[13px] text-(--color-accent-text) no-underline hover:underline"
      >
        Read the blog →
      </a>

      <hr className="border-(--color-border) my-4" />

      <SectionLabel className="mb-2">Resume</SectionLabel>
      <div className="text-[13px] text-(--color-ink-3)">
        A cozy little 3D room you can click around
      </div>
      <a
        href="/resume"
        className="inline-block mt-1.5 py-1 pointer-coarse:py-3 text-[13px] text-(--color-accent-text) no-underline hover:underline"
      >
        🛋️ Step into the room →
      </a>

      <hr className="border-(--color-border) my-4" />

      <SectionLabel className="mb-2.5">Connect</SectionLabel>
      <ul className="space-y-2.5 pointer-coarse:space-y-0 pointer-coarse:-my-2">
        {SOCIALS.map(({ href, label, icon }) => (
          <li key={href}>
            <a
              href={href}
              target={'_blank'}
              rel="noopener noreferrer"
              className="flex items-center gap-2 py-1 pointer-coarse:py-3 text-[14px] text-(--color-ink-2) hover:text-(--color-accent-text) transition-colors"
            >
              <span className="text-(--color-ink-4) transform -translate-y-0.5">
                {icon}
              </span>
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function WidgetGrid({ blogStats }: { blogStats: BlogStats }) {
  return (
    <div className="widget-grid">
      <Widget label="Currently" span={2}>
        <WidgetValue>Senior Software Engineer at Sticker Mule</WidgetValue>
        <div className="flex items-center gap-1 mt-1.5">
          <StatusDot className="-translate-0.5" pulse />
          <span className="text-[14px] text-(--color-ink-2)">
            <TypewriterText text="Navigating the AI-era of software engineering..." />
          </span>
        </div>
      </Widget>

      <Widget label="Based in" mobileFullWidth>
        <div className="flex items-center gap-2.5 mt-1">
          <span className="text-[28px]">🇮🇩</span>
          <div>
            <WidgetValue>
              <span className="text-[17px]">Jakarta</span>
            </WidgetValue>
            <WidgetSub>Indonesia · UTC+7</WidgetSub>
          </div>
        </div>
      </Widget>

      <NowWidget />
      <AboutWidget blogStats={blogStats} />

      <div className="col-span-2">
        <IOWrapper>
          {(show) => (show ? <ChessWidget /> : <ChessWidgetSkeleton />)}
        </IOWrapper>
      </div>
    </div>
  );
}
