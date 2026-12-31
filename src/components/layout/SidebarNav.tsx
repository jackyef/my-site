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
        'flex items-center gap-[9px] w-full px-[10px] py-3 lg:py-[7px] rounded-lg text-[13px] no-underline shrink-0 relative isolate transition-[background-color,color] duration-[130ms]',
        'md:justify-center lg:justify-start',
        isActive
          ? 'font-semibold text-(--color-accent-text)'
          : 'font-medium text-(--color-ink-3) bg-transparent hover:bg-(--color-bg-hover) hover:!text-(--color-ink-2)',
      )}
    >
      {isActive && (
        <motion.span
          aria-hidden="true"
          layoutId="sidebar-active"
          transition={{ type: 'spring', stiffness: 640, damping: 50 }}
          className="absolute inset-0 -z-10 rounded-lg bg-(--color-bg-active) pointer-events-none"
        >
          <span className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-(--color-accent-2) rounded-r-[3px]" />
        </motion.span>
      )}
      {/* `items-center` lands the icon on the centre of the label's line box,
          but the eye reads the label's cap band, which sits 0.2–1.0px higher
          across the switchable faces (measured at this 13px label beside its
          16px icon). One pixel covers the range — it lands the default face
          dead on and leaves the worst case under ¾ of a pixel out, where a
          fractional lift would only blur the icon's 1px strokes.

          Only where a label is actually rendered, though: on the icon-strip
          sidebar the same nudge just knocks the icon off-centre. */}
      <span
        className={cn(
          'shrink-0 flex items-center justify-center size-4 lg:-translate-y-px',
          !isActive && 'opacity-90',
        )}
      >
        <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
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
    <nav className="flex-1 overflow-y-auto p-[10px_8px]">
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
