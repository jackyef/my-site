import React from 'react';
import dynamic from 'next/dynamic';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { ContentArea } from './ContentArea';

const Sidebar = dynamic(() => import('./Sidebar').then((m) => m.Sidebar), {
  loading: () => (
    <div
      className="hidden md:block w-[240px] shrink-0 border-r border-(--color-border)"
      aria-hidden="true"
    />
  ),
});

const MobileNav = dynamic(
  () => import('./MobileNav').then((m) => m.MobileNav),
  { ssr: false },
);

const PwaInstallButton = dynamic(
  () => import('./PwaInstallButton').then((m) => m.PwaInstallButton),
  { ssr: false },
);

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Mount only the chrome that matches the viewport. After hydration we drop the
 * unused tree so desktop never pays for the FAB drawer and phones never keep
 * the full sidebar + Headless font picker warm. Dynamic imports keep both
 * chrome graphs out of each other's chunks.
 */
export function AppShell({ children }: AppShellProps) {
  // Exact complement of Tailwind `md` (768px) so fractional widths like
  // 767.5 CSS px from zoom still pick one chrome tree.
  const isMobile = useMediaQuery('(width < 768px)');
  const showSidebar = isMobile !== true;
  const showMobile = isMobile === true;

  return (
    <div
      style={{
        display: 'flex',
        height: '100dvh',
        overflow: 'hidden',
        background: 'var(--color-bg)',
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-(--color-bg-panel) focus:border focus:border-(--color-border) focus:text-(--color-accent-text) focus:text-sm focus:font-medium focus:shadow-md"
      >
        Skip to main content
      </a>

      {showSidebar && (
        <div className="hidden md:flex" style={{ flexShrink: 0 }}>
          <Sidebar />
        </div>
      )}

      <ContentArea>{children}</ContentArea>

      {showMobile && (
        <div className="md:hidden print-hide">
          <PwaInstallButton variant="mobile" />
          <MobileNav />
        </div>
      )}
    </div>
  );
}
