import { Card } from '@/components/common/Card';
import { SectionLabel } from '@/components/common/SectionLabel';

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
