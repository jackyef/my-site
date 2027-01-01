import { type ReactNode } from 'react';

import { cn } from '@/utils/styles/classNames';

export interface Tab {
  id: string;
  label: string;
  icon: ReactNode;
}

interface SectionTabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  /**
   * Extra classes for the sticky root — responsive visibility belongs here
   * rather than on a wrapper. A sticky element cannot travel outside its
   * parent's box, so wrapping this in a plain `<div>` collapses that box to the
   * height of the tabs and the bar scrolls away on the first flick.
   */
  className?: string;
}

/**
 * Reads as tabs, behaves as a table of contents.
 *
 * These carried `role="tablist"` / `role="tab"` / `aria-selected` for a while,
 * which promised something the page cannot keep: all four sections render and
 * stay visible at once, so a screen reader announced "tab 2 of 4, selected"
 * about a panel that was never hidden, and the arrow-key navigation the tab
 * role requires was never implemented. They are links to anchors on one long
 * page, so that is what they say now — with `aria-current="location"` marking
 * whichever section you have scrolled to.
 */
export function SectionTabs({
  tabs,
  activeTab,
  onTabChange,
  className,
}: SectionTabsProps) {
  return (
    <div
      className={cn(
        'bg-(--color-surface-page) shrink-0 sticky top-0 z-(--z-sticky) transition-[background-color] duration-[220ms] ease-out',
        className,
      )}
    >
      <nav
        aria-label="Sections"
        className="mx-auto max-w-[880px] px-5 py-3 md:px-13"
      >
        <div className="section-dock flex w-fit max-w-full overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <a
                key={tab.id}
                aria-label={tab.label}
                href={`#${tab.id}`}
                id={`tab-${tab.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => {
                  // Leave modified clicks alone — open-in-new-tab still works.
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  ) {
                    return;
                  }

                  event.preventDefault();
                  onTabChange(tab.id);
                }}
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap no-underline"
              >
                <span className="shrink-0 flex items-center">{tab.icon}</span>
                {tab.label}
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
