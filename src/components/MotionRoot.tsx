import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/**
 * Local reduced-motion boundary for motion islands. Kept off `_app` so the
 * motion runtime is not pulled into every route's shared shell — only trees
 * that actually animate wrap themselves here.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
