import { motion } from 'motion/react';
import { useRouter } from 'next/router';
import Link from 'next/link';

import { SectionLabel } from '@/components/common/SectionLabel';

import { cn } from '@/utils/styles/classNames';

import {
  PAGE_LINKS,
  TOOL_LINKS,
  isNavItemActive,
  type NavItem,
} from './navigation';

function NavButton({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const { Icon } = item;

  return (
    <Link
      href={item.href}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'nav-choice flex items-center gap-3 w-full px-3 min-h-11 rounded-xl text-sm no-underline shrink-0 relative isolate transition-[background-color,color] duration-[130ms]',
        'md:justify-center lg:justify-start',
        isActive
          ? 'font-semibold text-on-accent'
          : 'font-medium text-content-secondary bg-transparent hover:bg-surface-hover',
      )}
    >
      {isActive && (
        <motion.span
          aria-hidden="true"
          layoutId="sidebar-active"
          transition={{ type: 'spring', stiffness: 640, damping: 50 }}
          className="absolute inset-0 -z-10 rounded-xl bg-action-face shadow-action pointer-events-none"
        />
      )}
      <span
        className={cn(
          'shrink-0 flex items-center justify-center size-4 lg:-translate-y-px',
          !isActive && 'opacity-90',
        )}
      >
        <Icon size={18} strokeWidth={2.4} aria-hidden="true" />
      </span>
      {/* Label hidden on icon-strip sidebar */}
      <span className="hidden lg:block">{item.label}</span>
    </Link>
  );
}

export function SidebarNav() {
  const router = useRouter();
  const isActive = (item: NavItem) => isNavItemActive(item, router.pathname);

  return (
    <nav className="flex-1 overflow-y-auto px-2 lg:px-4 py-4 space-y-1">
      <SectionLabel className="hidden lg:block px-2 pt-[10px] pb-[5px]">
        Pages
      </SectionLabel>
      {PAGE_LINKS.map((item) => (
        <NavButton key={item.href} item={item} isActive={isActive(item)} />
      ))}

      <SectionLabel className="hidden lg:block px-2 pt-[10px] pb-[5px]">
        Misc
      </SectionLabel>
      {TOOL_LINKS.map((item) => (
        <NavButton key={item.href} item={item} isActive={isActive(item)} />
      ))}
    </nav>
  );
}
