import React from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import { MobileNav } from './MobileNav';
import { ContentArea } from './ContentArea';
import { PwaInstallButton } from './PwaInstallButton';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Mount only the chrome that matches the viewport. After hydration we drop the
 * unused tree so desktop never pays for the FAB drawer and phones never keep
 * the full sidebar + Headless font picker warm.
 */
export function AppShell({ children }: AppShellProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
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
