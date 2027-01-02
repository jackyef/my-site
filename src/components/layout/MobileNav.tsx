import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react';
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
} from 'motion/react';
import {
  CircleDotIcon,
  DownloadIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  XIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

import { SectionLabel } from '@/components/common/SectionLabel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { useCommandPaletteContext } from '@/components/CommandPalette/hooks/useCommandPaletteContext';

import { useFontPairing } from '@/hooks/useFontPairing';
import { Theme, useTheme } from '@/hooks/useTheme';

import { cn } from '@/utils/styles/classNames';

import { FontSwitcher } from './FontSwitcher';
import {
  PAGE_LINKS,
  TOOL_LINKS,
  isNavItemActive,
  type NavItem,
} from './navigation';

const sheetAction =
  'flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-[14px] font-[inherit] text-(--color-ink-2) bg-transparent border-0 cursor-pointer transition-colors duration-[130ms] hover:bg-(--color-bg-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus-ring)';

const THEME_OPTS: { value: Theme; icon: React.ReactNode; label: string }[] = [
  {
    value: 'light',
    icon: <SunIcon size={13} aria-hidden="true" />,
    label: 'Light',
  },
  {
    value: 'dim',
    icon: <MoonIcon size={13} aria-hidden="true" />,
    label: 'Dim',
  },
  {
    value: 'dark',
    icon: <CircleDotIcon size={13} aria-hidden="true" />,
    label: 'Dark',
  },
];

export function MobileNav({ onInstall }: { onInstall?: () => void }) {
  const [sheet, setSheet] = useState<'open' | 'closed' | 'palette'>('closed');
  const open = sheet === 'open';
  const { setIsOpen: setCommandPaletteOpen } = useCommandPaletteContext();
  const { theme, setTheme } = useTheme();
  const { pairing, setPairing } = useFontPairing();
  const router = useRouter();
  const drag = useDragControls();
  const reduced = useReducedMotion();

  const openCommandPalette = () => {
    // Headless UI restores focus to the menu trigger in a microtask on
    // unmount. Let it finish before the palette focuses its search input.
    flushSync(() => setSheet('palette'));
    queueMicrotask(() => setCommandPaletteOpen(true));
  };

  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px)');
    const dismiss = () => {
      if (desktop.matches) setSheet('closed');
    };
    desktop.addEventListener('change', dismiss);
    return () => desktop.removeEventListener('change', dismiss);
  }, []);

  const renderLink = (item: NavItem) => {
    const active = isNavItemActive(item, router.pathname);
    const { Icon } = item;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setSheet('closed')}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex items-center gap-3 px-3 min-h-12 rounded-xl text-[14px] no-underline',
          active
            ? 'font-semibold text-(--color-accent-text) bg-(--color-bg-active)'
            : 'font-normal text-(--color-ink-2) bg-transparent',
        )}
      >
        <Icon size={16} aria-hidden="true" />
        {item.label}
      </Link>
    );
  };

  return (
    <>
      <motion.button
        onClick={() => setSheet('open')}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        whileTap={{ scale: 0.97 }}
        className="fixed right-5 z-(--z-chrome-fab) size-[52px] rounded-full bg-(--color-accent) [background-image:var(--fab-fill)] text-(--color-on-accent) cursor-pointer grid place-items-center shadow-(--shadow-fab)"
        style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <MenuIcon size={20} aria-hidden />
      </motion.button>
      {/* Retire the sheet's focus trap immediately when the palette takes over.
          Ordinary dismissals still play the exit animation. */}
      <AnimatePresence key={sheet === 'palette' ? 'palette' : 'navigation'}>
        {open && (
          <Dialog
            static
            open
            onClose={() => setSheet('closed')}
            className="fixed inset-0 z-(--z-modal)"
          >
            <DialogBackdrop
              as={motion.div}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.16 } }}
              exit={{ opacity: 0, transition: { duration: 0.16 } }}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            />
            <DialogPanel
              as={motion.div}
              initial={{ y: reduced ? 0 : '100%', opacity: 0 }}
              animate={{
                y: 0,
                opacity: 1,
                transition: { duration: 0.27, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{
                y: reduced ? 0 : '100%',
                opacity: 0,
                transition: { duration: 0.17, ease: 'easeIn' },
              }}
              drag={reduced ? false : 'y'}
              dragControls={drag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.85 }}
              dragMomentum={false}
              onDragEnd={(_, info) => {
                if (info.offset.y > 96 || info.velocity.y > 600)
                  setSheet('closed');
              }}
              className="fixed inset-x-0 mx-auto bottom-0 w-full max-w-lg max-h-[calc(100dvh-1rem-env(safe-area-inset-top))] flex flex-col rounded-t-3xl overflow-hidden bg-(--color-bg-panel) [background-image:var(--panel-fill)] shadow-(--shadow-lg)"
            >
              <div
                className="shrink-0 relative flex items-center justify-between pt-3 pl-5 pr-2 touch-none select-none"
                onPointerDown={(event) => {
                  if (!(event.target as Element).closest('button'))
                    drag.start(event);
                }}
              >
                <span
                  aria-hidden
                  className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full w-10 h-1 bg-(--color-border-hi)"
                />
                <DialogTitle className="text-[18px] font-serif font-semibold">
                  Navigation
                </DialogTitle>
                <button
                  className="grid size-11 place-items-center rounded-full"
                  aria-label="Close navigation menu"
                  onClick={() => setSheet('closed')}
                >
                  <XIcon size={18} />
                </button>
              </div>
              <div className="overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
                <nav aria-label="Site" className="px-2 pb-2">
                  {PAGE_LINKS.map(renderLink)}

                  <SectionLabel className="px-3 pt-3 pb-1">Misc</SectionLabel>
                  {TOOL_LINKS.map(renderLink)}
                </nav>

                <div className="border-t border-(--panel-tray-edge) px-3 py-2">
                  <button
                    type="button"
                    onClick={openCommandPalette}
                    className={sheetAction}
                  >
                    <SearchIcon size={16} aria-hidden="true" />
                    <span className="flex-1">Quick actions</span>
                    <span
                      className="text-[11px] text-(--color-ink-4)"
                      aria-hidden="true"
                    >
                      Search
                    </span>
                  </button>
                  {onInstall && (
                    <button
                      type="button"
                      onClick={onInstall}
                      className={sheetAction}
                    >
                      <DownloadIcon size={16} aria-hidden="true" />
                      Install app
                    </button>
                  )}
                </div>

                <div className="border-t border-(--panel-tray-edge) bg-(--panel-tray) px-5 py-3 flex items-stretch gap-2">
                  <div className="flex-1 min-w-0">
                    <SegmentedControl
                      className="theme-control"
                      size="touch"
                      options={THEME_OPTS}
                      value={theme}
                      onChange={setTheme}
                    />
                  </div>
                  <FontSwitcher
                    pairing={pairing}
                    onPairingChange={setPairing}
                    anchor="top end"
                    className="w-12.5 shrink-0"
                    compact
                  />
                </div>
              </div>
            </DialogPanel>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}
