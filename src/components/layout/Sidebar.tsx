import { SearchIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/common/Button';
import { useCommandPaletteContext } from '@/components/CommandPalette/hooks/useCommandPaletteContext';

import { useFontPairing } from '@/hooks/useFontPairing';
import { useShortcutLabel } from '@/hooks/useShortcutLabel';
import { useTheme } from '@/hooks/useTheme';

import { FontSwitcher } from './FontSwitcher';
import { PwaInstallButton } from './PwaInstallButton';
import { SidebarNav } from './SidebarNav';
import { ThemeSwitcher } from './ThemeSwitcher';

function LogoMark() {
  return (
    <Link
      href="/"
      aria-label="jackyef.com"
      className="site-mark flex items-center gap-2.5 rounded-lg"
    >
      <div className="brand-key" aria-hidden="true">
        J
      </div>
      {/* Hide domain text on narrow (icon-strip) sidebar */}
      <span className="hidden lg:inline">
        Jackyef<span>.com</span>
      </span>
    </Link>
  );
}

export function Sidebar({ install }: { install?: () => void }) {
  const { setIsOpen } = useCommandPaletteContext();
  const { theme, setTheme } = useTheme();
  const { pairing, setPairing } = useFontPairing();
  const shortcut = useShortcutLabel('K');

  return (
    <aside
      aria-label="Main navigation"
      className="sidebar shrink-0 h-dvh sticky top-0 flex flex-col bg-(--color-surface-sidebar) border-r border-(--color-border) overflow-y-auto overflow-x-hidden md:w-[60px] lg:w-60"
    >
      {/* Top: Logo + CMD trigger */}
      <div className="px-4 pt-[18px] pb-3 border-b border-(--color-border) [border-bottom-width:var(--border-hairline)]">
        <LogoMark />

        {/* CMD trigger — hidden on icon-strip sidebar */}
        <button
          onClick={() => setIsOpen(true)}
          className="quick-action hidden lg:flex mt-5 w-full items-center gap-[6px] px-[10px] py-[6px] rounded-lg border border-(--color-border) bg-(--color-surface-page) text-(--color-content-tertiary) text-[13px] cursor-pointer font-[inherit] text-left transition-[border-color,color] duration-[150ms] hover:border-(--color-accent-tint) hover:text-(--color-content-secondary)"
        >
          <SearchIcon size={13} aria-hidden="true" />
          <span className="flex-1">Quick actions…</span>
          {/* `min-w` holds the row steady across the ⌘K → Ctrl K correction
              that lands after mount on non-Mac platforms. */}
          <kbd className="shortcut-key">{shortcut}</kbd>
        </button>

        {/* CMD icon button — visible only on icon-strip sidebar */}
        <div className="mt-3 flex justify-center lg:hidden">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setIsOpen(true)}
            title={`Quick actions (${shortcut})`}
            aria-label="Quick actions"
          >
            <SearchIcon aria-hidden />
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <SidebarNav />

      {/* Bottom: Theme + Social */}
      <div className="px-2 py-5 lg:px-4 flex flex-col gap-2">
        {/* Compact (icon-strip md–lg) */}
        <div className="md:flex lg:hidden flex-col gap-2">
          {install && <PwaInstallButton install={install} compact />}
          <ThemeSwitcher theme={theme} onThemeChange={setTheme} compact />
          <FontSwitcher
            pairing={pairing}
            onPairingChange={setPairing}
            anchor="bottom start"
            className="w-full"
            compact
          />
        </div>
        {/* Full (lg+) — a row each.
            The font picker used to ride along on the theme row, which left the
            three-segment control 159px to render labels that need 170–178px
            depending on the pairing. `flex-1` segments will not shrink below
            their content, so they spilled and the wrapper's overflow-hidden
            ate the tail of "Dark" — in every one of the six typefaces, not
            just one unlucky pairing. Nothing short of dropping the labels
            fixes that on a shared row, and the labels are the only way to
            tell dim from dark before you click.

            Given a row of its own the picker also stops being an unlabelled
            "T" and names the pairing it is currently set to. */}
        <div className="hidden lg:flex flex-col gap-3">
          {install && <PwaInstallButton install={install} />}
          <ThemeSwitcher theme={theme} onThemeChange={setTheme} />
          <FontSwitcher
            pairing={pairing}
            onPairingChange={setPairing}
            anchor="top start"
            className="w-full"
          />
        </div>
      </div>
    </aside>
  );
}
