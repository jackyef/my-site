import { useState } from 'react';

import { ChessComTimeControl } from 'types/chesscom';
import { ChessComTimeControlIcon } from '@/components/ChessComStats/ChessComTimeCategoryIcon';
import { useMatchesSummary } from '@/components/ChessComStats/hooks/useMatchesSummary';
import { useStats } from '@/components/ChessComStats/hooks/useStats';
import { AnimatedNumber } from '@/components/common/AnimatedNumber';
import { Card } from '@/components/common/Card';
import { SectionLabel } from '@/components/common/SectionLabel';
import {
  SegmentedControl,
  SegmentOption,
} from '@/components/common/SegmentedControl';

import { cn } from '@/utils/styles/classNames';

const CHESS_USER_ID = '344047395';
const CHESS_USERNAME = 'PixelParser';
const TIME_CONTROLS: ChessComTimeControl[] = ['rapid', 'blitz', 'bullet'];

const TC_OPTIONS: SegmentOption<ChessComTimeControl>[] = TIME_CONTROLS.map(
  (control) => ({
    value: control,
    icon: <ChessComTimeControlIcon timeControl={control} />,
    title: control,
  }),
);

function ChessBoardDeco() {
  const cells = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      if ((row + col) % 2 === 0) {
        cells.push(
          <rect
            key={`${row}-${col}`}
            x={col * 14}
            y={row * 14}
            width={14}
            height={14}
            rx={2}
          />,
        );
      }
    }
  }
  return (
    <svg
      width="70"
      height="70"
      viewBox="0 0 70 70"
      fill="currentColor"
      className="text-(--color-ink)"
    >
      {cells}
    </svg>
  );
}

function WLDBar({ w, d, l }: { w: number; d: number; l: number }) {
  const total = w + d + l;

  return (
    <div className="mt-3">
      <div className="flex rounded-full overflow-hidden h-[6px] mb-[6px]">
        {total > 0 ? (
          <>
            <div
              className="bg-(--color-success) rounded-l-full"
              style={{ flex: w }}
            />
            <div className="bg-(--color-ink-4) mx-[1px]" style={{ flex: d }} />
            <div
              className="bg-[oklch(0.6407_0.1681_23.0773)] rounded-r-full"
              style={{ flex: l }}
            />
          </>
        ) : (
          <div className="bg-(--color-border) w-full rounded-full" />
        )}
      </div>
      <div className="flex justify-between text-[12px] font-medium">
        <span className="text-(--color-success-text)">
          {total > 0 ? `${w}W` : '\u00A0'}
        </span>
        <span className="text-(--color-ink-3)">
          {total > 0 ? `${d}D` : '\u00A0'}
        </span>
        <span className="text-(--color-danger-text)">
          {total > 0 ? `${l}L` : '\u00A0'}
        </span>
      </div>
    </div>
  );
}

function Widget({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Card hover className="px-[16px] py-[14px] cursor-default">
      <SectionLabel className="mb-2">{label}</SectionLabel>
      {children}
    </Card>
  );
}

export function ChessWidget() {
  const [tc, setTc] = useState<ChessComTimeControl>('bullet');

  const { stats, matches } = useStats({
    userId: CHESS_USER_ID,
    timeControl: tc,
  });
  const matchesSummary = useMatchesSummary({
    matches,
    username: CHESS_USERNAME,
  });

  const allTimeWins = stats ? stats.white_win_count + stats.black_win_count : 0;
  const allTimeDraws = stats
    ? stats.white_draw_count + stats.black_draw_count
    : 0;
  const allTimeLosses = stats
    ? stats.white_loss_count + stats.black_loss_count
    : 0;

  const streakEmoji =
    matchesSummary?.lastResult === 'wins'
      ? '🔥'
      : matchesSummary?.lastResult === 'losses'
        ? '🥶'
        : '↔️';

  const streakLabel = matchesSummary
    ? `${
        matchesSummary.lastResult === 'wins'
          ? 'win'
          : matchesSummary.lastResult === 'losses'
            ? 'loss'
            : 'draw'
      } streak`
    : '';

  return (
    <Widget label="Chess.com">
      <div className="relative min-h-[180px]">
        <div
          className="absolute top-[-4px] right-0 opacity-[0.05] pointer-events-none"
          aria-hidden="true"
        >
          <ChessBoardDeco />
        </div>

        <SegmentedControl
          options={TC_OPTIONS}
          value={tc}
          onChange={setTc}
          className="w-fit"
        />

        <div className="mt-4">
          <div
            className={cn(
              'font-serif text-[42px] font-bold text-(--color-ink) leading-none transition-opacity duration-300',
              stats ? 'opacity-100' : 'opacity-30',
            )}
          >
            <AnimatedNumber value={stats?.rating_last} />
          </div>
          <div className="text-[13px] text-(--color-ink-3) mt-1">
            {stats ? `Peak ${stats.rating_max}` : '\u00A0'}
          </div>
        </div>

        <a
          href="https://chess.com/member/pixelparser"
          target="_blank"
          rel="noopener noreferrer"
          className="text-(--color-accent-text) font-serif text-[14px] font-semibold no-underline inline-block mt-0.5"
        >
          PixelParser ↗
        </a>

        <div
          className={cn(
            'transition-opacity duration-300',
            stats ? 'opacity-100' : 'opacity-0',
          )}
        >
          <WLDBar w={allTimeWins} d={allTimeDraws} l={allTimeLosses} />
        </div>

        <div
          className={cn(
            'flex items-center justify-between mt-2 text-[12px] text-(--color-ink-3) transition-opacity duration-300',
            stats ? 'opacity-100' : 'opacity-0',
          )}
        >
          <span>
            {matchesSummary
              ? `Last ${matchesSummary.totalMatches}: ${matchesSummary.wins}W ${matchesSummary.draws}D ${matchesSummary.losses}L`
              : '\u00A0'}
          </span>
          <span>
            {matchesSummary
              ? `${streakEmoji} ${matchesSummary.streakCount} ${streakLabel}`
              : ''}
          </span>
        </div>
      </div>
    </Widget>
  );
}

export function ChessWidgetSkeleton() {
  return (
    <Card hover className="px-[16px] py-[14px] cursor-default">
      <SectionLabel className="mb-2">Chess.com</SectionLabel>
      <div className="min-h-[180px]" role="status" aria-busy="true">
        <span className="sr-only">Loading chess stats</span>
        <div className="h-8 w-36 rounded-lg bg-(--color-bg-hover) animate-skeleton" />
        <div className="mt-4 h-10 w-24 rounded bg-(--color-bg-hover) animate-skeleton" />
        <div className="mt-2 h-3 w-20 rounded bg-(--color-bg-hover) animate-skeleton" />
        <div className="mt-4 h-1.5 w-full rounded-full bg-(--color-bg-hover) animate-skeleton" />
        <div className="mt-3 flex justify-between">
          <div className="h-3 w-28 rounded bg-(--color-bg-hover) animate-skeleton" />
          <div className="h-3 w-16 rounded bg-(--color-bg-hover) animate-skeleton" />
        </div>
      </div>
    </Card>
  );
}
