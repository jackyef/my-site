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
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  XIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { SectionLabel } from '@/components/common/SectionLabel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { useCommandPaletteContext } from '@/components/CommandPalette/hooks/useCommandPaletteContext';

import { useFontPairing } from '@/hooks/useFontPairing';
import { Theme, useTheme } from '@/hooks/useTheme';

import { cn } from '@/utils/styles/classNames';

import { PwaInstallButton } from './PwaInstallButton';
import { FontSwitcher } from './FontSwitcher';
import {
  PAGE_LINKS,
  TOOL_LINKS,
  isNavItemActive,
  type NavItem,
} from './navigation';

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

export function MobileNav({ install }: { install?: () => void }) {
  const [open, setOpen] = useState(false);
  const { setIsOpen: setCommandPaletteOpen } = useCommandPaletteContext();
  const { theme, setTheme } = useTheme();
  const { pairing, setPairing } = useFontPairing();
  const router = useRouter();
  const drag = useDragControls();
  const reduced = useReducedMotion();

  const openCommandPalette = () => {
    setOpen(false);
    setCommandPaletteOpen(true);
  };

  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px)');
    const dismiss = () => {
      if (desktop.matches) setOpen(false);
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
        onClick={() => setOpen(false)}
        aria-label={item.label}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'nav-choice flex items-center gap-3 px-3 min-h-12 rounded-xl text-[14px] no-underline',
          active
            ? 'font-semibold text-on-accent bg-action-face shadow-action'
            : 'font-normal text-(--color-content-secondary) bg-transparent',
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
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        whileTap={{ scale: 0.97 }}
        className="fixed right-5 z-(--z-chrome-fab) size-[52px] rounded-full bg-action-face text-on-accent cursor-pointer grid place-items-center shadow-action active:shadow-action-pressed"
        style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <MenuIcon size={23} strokeWidth={2.6} aria-hidden />
      </motion.button>
      <AnimatePresence>
        {open && (
          <Dialog
            static
            open
            onClose={() => setOpen(false)}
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
                if (info.offset.y > 96 || info.velocity.y > 600) setOpen(false);
              }}
              className="fixed inset-x-0 mx-auto bottom-0 w-full max-w-lg max-h-[calc(100dvh-1rem-env(safe-area-inset-top))] flex flex-col rounded-t-3xl overflow-hidden bg-(--color-surface-raised) [background-image:var(--panel-fill)] shadow-(--shadow-overlay)"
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
                  className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full w-10 h-1 bg-(--color-border-strong)"
                />
                <DialogTitle className="text-lg font-action font-black uppercase">
                  Navigation
                </DialogTitle>
                <button
                  className="grid size-11 place-items-center rounded-full"
                  aria-label="Close navigation menu"
                  onClick={() => setOpen(false)}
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

                {install && (
                  <div className="px-4 pb-3">
                    <PwaInstallButton install={install} />
                  </div>
                )}
                <div className="mobile-tools px-4 py-2">
                  <button
                    type="button"
                    onClick={openCommandPalette}
                    className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-[14px] font-[inherit] text-(--color-content-secondary) bg-transparent border-0 cursor-pointer transition-colors duration-[130ms] hover:bg-(--color-surface-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus-ring)"
                  >
                    <SearchIcon size={16} aria-hidden="true" />
                    <span className="flex-1">Quick actions</span>
                  </button>
                </div>

                <div className="border-t border-(--panel-tray-edge) bg-(--panel-tray) px-5 py-3 flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <SegmentedControl
                      size="touch"
                      className="theme-control"
                      options={THEME_OPTS}
                      value={theme}
                      onChange={setTheme}
                    />
                  </div>
                  <FontSwitcher
                    pairing={pairing}
                    onPairingChange={setPairing}
                    anchor="top end"
                    className="shrink-0"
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
