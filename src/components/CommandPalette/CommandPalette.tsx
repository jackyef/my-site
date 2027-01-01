import * as Dialog from '@radix-ui/react-dialog';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import { XIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Surface } from '@/components/common/Surface';

import { cn } from '@/utils/styles/classNames';

import { ActiveOptionContext } from './activeOption';
import { useCommandPaletteContext } from './hooks/useCommandPaletteContext';
import { useNavigationAction } from './hooks/useNavigationAction';
import { usePostSearch } from './hooks/usePostSearch';
import { useStaticResult } from './hooks/useStaticResult';
import { ResultBox } from './ResultBox';
import { ResultSection } from './ResultSection';
import { SearchInput } from './SearchInput';

export default () => {
  const { isOpen, setIsOpen } = useCommandPaletteContext();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // Radix restores focus to a Dialog.Trigger, and this palette has none — it
  // opens from a global ⌘K listener. Without this the caret landed on <body>
  // after Escape and a keyboard user had to tab in from the top of the page.
  const openerRef = useRef<HTMLElement | null>(null);
  const search = query.trim();
  const { recentPages, actionQueries, externalLinkResult, pageSearchResult } =
    useStaticResult({ query: search });
  const { data: postSearchResult, isLoading, isError } = usePostSearch(search);

  const closeCommandPalette = useCallback(() => {
    setIsOpen(false);
  }, [setIsOpen]);

  const { setShouldCloseAfterNavigation } = useNavigationAction({
    onCommandPaletteClose: closeCommandPalette,
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey && event.key === 'k') ||
        (event.ctrlKey && event.key === 'k')
      ) {
        event.preventDefault();

        setIsOpen((prev) => {
          // Remember where the caret was standing before we take it away.
          if (!prev && document.activeElement instanceof HTMLElement) {
            openerRef.current = document.activeElement;
          }

          return !prev;
        });
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [setIsOpen]);

  const getOptions = useCallback(
    () =>
      Array.from(
        contentRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ??
          [],
      ),
    [],
  );

  // The dialog mounts its content one frame after opening.
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }

    const frame = requestAnimationFrame(() =>
      setActiveId(getOptions()[0]?.id ?? null),
    );
    return () => cancelAnimationFrame(frame);
  }, [
    isOpen,
    query,
    recentPages,
    actionQueries,
    pageSearchResult,
    externalLinkResult,
    postSearchResult,
    getOptions,
  ]);

  const moveActive = (delta: number) => {
    const options = getOptions();
    if (options.length === 0) return;

    const currentIndex = options.findIndex((el) => el.id === activeId);
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + delta + options.length) % options.length;
    const next = options[nextIndex];

    setActiveId(next.id);
    next.scrollIntoView({ block: 'nearest' });
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveActive(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveActive(-1);
    } else if (e.key === 'Enter' && activeId) {
      e.preventDefault();
      getOptions()
        .find((el) => el.id === activeId)
        ?.click();
    }
  };

  const handleChangeQuery: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const { value } = e.target;

    setQuery(value);
  };

  const hasActions = actionQueries.length > 0;
  const hasPostResults = postSearchResult.length > 0;
  const hasPageResults = pageSearchResult.length > 0;
  const hasExternalLinkResults = externalLinkResult.length > 0;
  const hasResults =
    hasActions || hasPostResults || hasPageResults || hasExternalLinkResults;

  return (
    <ActiveOptionContext.Provider value={activeId}>
      <Dialog.Root open={isOpen} onOpenChange={setIsOpen} modal>
        <Dialog.Overlay>
          <div
            className="backdrop-blur fixed inset-0 animate-palette-overlay z-(--z-modal-backdrop)"
            style={{ background: 'rgba(0, 0, 0, 0.3)' }}
          />
        </Dialog.Overlay>
        <Dialog.Content
          asChild
          onCloseAutoFocus={(event) => {
            const opener = openerRef.current;
            if (!opener?.isConnected) return;

            event.preventDefault();
            opener.focus();
          }}
        >
          <Surface
            ref={contentRef}
            elevation="lg"
            rounded="lg"
            onKeyDown={handleKeyDown}
            className={cn(
              'p-1.5',
              'animate-palette-in',
              'transition-colors',
              'duration-200',
              'text-(--color-content-secondary)',
              // Centred with auto margins rather than a -50% translate, so the
              // entrance keyframe owns `transform` outright and cannot fight a
              // layout offset baked into the same property.
              'fixed inset-x-0 mx-auto w-[90vw] max-w-lg',
              'z-(--z-modal)',
            )}
            style={{
              top: '12vh',
            }}
          >
            <VisuallyHidden.Root>
              <Dialog.Title>Command palette</Dialog.Title>
              <Dialog.Description>
                Search for actions, pages, and posts
              </Dialog.Description>
            </VisuallyHidden.Root>
            <SearchInput
              placeholder="Search pages, articles, actions…"
              value={query}
              autoFocus
              onChange={handleChangeQuery}
              hasResults={hasResults}
              activeId={activeId}
            />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close command palette"
                className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-md border-0 bg-transparent text-(--color-content-tertiary) cursor-pointer md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus-ring)"
              >
                <XIcon size={16} aria-hidden="true" />
              </button>
            </Dialog.Close>
            {hasResults && (
              <ResultBox>
                <ResultSection
                  query=""
                  results={recentPages}
                  type="navigation"
                  heading="Recent"
                  onResultClick={setShouldCloseAfterNavigation}
                />
                {/* Actions */}
                <ResultSection
                  query={query}
                  results={actionQueries}
                  type="action"
                  heading="Actions"
                />

                {/* Pages */}
                <ResultSection
                  query={query}
                  results={pageSearchResult}
                  type="navigation"
                  heading="Pages"
                  onResultClick={setShouldCloseAfterNavigation}
                />

                {/* External links */}
                <ResultSection
                  query={query}
                  results={externalLinkResult}
                  type="navigation-external"
                  heading="External links"
                />

                {/* Posts */}
                <ResultSection
                  query={query}
                  results={postSearchResult}
                  type="navigation"
                  heading="Posts"
                  onResultClick={setShouldCloseAfterNavigation}
                />
              </ResultBox>
            )}
            {!hasResults && !isLoading && !isError && search && (
              <div
                className="border-t border-(--color-border) px-3 py-8 text-center text-sm text-(--color-content-tertiary)"
                role="status"
              >
                No actions, pages, or posts match “{query.trim()}”.
              </div>
            )}
            {(isLoading || isError) && (
              <div
                role="status"
                className="px-3 py-2 text-xs text-(--color-content-tertiary)"
              >
                {isLoading
                  ? 'Searching articles…'
                  : 'Article search is unavailable. Try again shortly.'}
              </div>
            )}
            <div className="hidden md:flex items-center gap-4 border-t border-(--color-border) px-3 pt-2 pb-1 text-xs text-(--color-content-tertiary)">
              <span>
                <kbd>↑ ↓</kbd> Navigate
              </span>
              <span>
                <kbd>↵</kbd> Select
              </span>
              <span className="ml-auto">
                <kbd>Esc</kbd> Close
              </span>
            </div>
          </Surface>
        </Dialog.Content>
      </Dialog.Root>
    </ActiveOptionContext.Provider>
  );
};
