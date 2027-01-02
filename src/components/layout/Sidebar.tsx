import { SearchIcon } from 'lucide-react';
import Link from 'next/link';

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
      aria-label="Jacky Efendi home"
      className="sidebar-logo flex h-11 items-center justify-center rounded-lg lg:pl-2 text-(--color-accent-text) lg:justify-start"
    >
      <span aria-hidden="true">
        <span className="logo-prefix">
          jf<span className="logo-paren">(</span>
        </span>
        <span className="logo-condition">
          <span className="hidden lg:inline">
            site ==={' '}
            <span className="text-(--code-blue)">&quot;jackyef.com&quot;</span>
          </span>
          <span className="lg:hidden text-(--code-blue)">true</span>
        </span>
        <span className="logo-paren logo-close">)</span>
      </span>
    </Link>
  );
}

export function Sidebar({ onInstall }: { onInstall?: () => void }) {
  const { setIsOpen } = useCommandPaletteContext();
  const { theme, setTheme } = useTheme();
  const { pairing, setPairing } = useFontPairing();
  const shortcut = useShortcutLabel('K');

  return (
    <aside
      aria-label="Main navigation"
      className="sidebar shrink-0 h-dvh sticky top-0 flex flex-col bg-(--color-bg-sidebar) border-r border-(--color-border) overflow-y-auto overflow-x-hidden md:w-[60px] lg:w-[220px]"
    >
      {/* Top: Logo + CMD trigger */}
      <div className="flex flex-col gap-1 px-2 pt-2 pb-3 border-b border-(--color-border) [border-bottom-width:var(--border-hairline)]">
        <LogoMark />

        {/* CMD trigger — hidden on icon-strip sidebar */}
        <button
          onClick={() => setIsOpen(true)}
          className="hidden lg:flex h-9 w-full items-center gap-2 px-2 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-ink-3) text-[13px] cursor-pointer font-[inherit] text-left transition-[border-color,color] duration-150 hover:border-(--color-accent-l) hover:text-(--color-ink-2)"
        >
          <SearchIcon
            size={16}
            strokeWidth={1.5}
            className="-translate-y-px"
            aria-hidden="true"
          />
          <span className="flex-1">Quick actions…</span>
          {/* `min-w` holds the row steady across the ⌘K → Ctrl K correction
              that lands after mount on non-Mac platforms. */}
          <kbd className="ml-auto min-w-[3.2em] text-center font-[inherit] text-[10px] border border-(--color-border) rounded-[4px] px-[5px] py-[1px] text-(--color-ink-3)">
            {shortcut}
          </kbd>
        </button>

        {/* CMD icon button — visible only on icon-strip sidebar */}
        <button
          onClick={() => setIsOpen(true)}
          title={`Quick actions (${shortcut})`}
          aria-label="Quick actions"
          className="flex lg:hidden h-10 w-full items-center justify-center rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-ink-3) cursor-pointer font-[inherit] transition-[background,border-color] duration-[130ms] hover:bg-(--color-bg-hover) hover:border-(--color-accent-l)"
        >
          <SearchIcon size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {/* Navigation */}
      <SidebarNav />

      {/* Bottom: Theme + Social */}
      <div className="px-2 py-3 border-t border-(--color-border) [border-top-width:var(--border-hairline)] flex flex-col gap-2">
        <PwaInstallButton onInstall={onInstall} />
        {/* Compact (icon-strip md–lg) */}
        <div className="md:flex lg:hidden flex-col gap-2">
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
        <div className="hidden lg:flex flex-col gap-2">
          <ThemeSwitcher theme={theme} onThemeChange={setTheme} />
          <FontSwitcher
            pairing={pairing}
            onPairingChange={setPairing}
            anchor="top start"
            className="h-9 w-full gap-2 px-2 pointer-coarse:h-auto [&>svg:first-child]:size-4"
          />
        </div>
      </div>
    </aside>
  );
}
