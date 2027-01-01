import { MotionConfig } from 'motion/react';
import React, { useEffect, useState } from 'react';

import { usePwaInstall } from '@/hooks/usePwaInstall';

import { MobileNav } from './MobileNav';
import { ContentArea } from './ContentArea';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { isReady, trigger } = usePwaInstall();
  const install = isReady ? () => trigger() : undefined;
  const [mounted, setMounted] = useState(false);

  const [keyboard, setKeyboard] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onKey = () => setKeyboard(true);
    const onPointer = () => setKeyboard(false);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        height: '100dvh',
        // Keep focus and scroll anchoring from shifting the shell on resize.
        overflow: 'clip',
        background: 'var(--color-surface-page)',
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-(--color-surface-raised) focus:border focus:border-(--color-border) focus:text-(--color-accent-text) focus:text-sm focus:font-medium focus:shadow-md"
      >
        Skip to main content
      </a>

      {/* Sidebar — hidden on mobile (<768px) */}
      <div className="hidden md:flex" style={{ flexShrink: 0 }}>
        <MotionConfig reducedMotion={keyboard ? 'always' : 'user'}>
          <Sidebar install={install} />
        </MotionConfig>
      </div>

      {/* Content area */}
      <ContentArea keyboard={keyboard}>{children}</ContentArea>

      {/* Mobile FAB nav — mobile only */}
      <div className="md:hidden">
        {mounted && <MobileNav install={install} />}
      </div>
    </div>
  );
}
