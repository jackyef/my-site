import dynamic from 'next/dynamic';

/**
 * Toasts are rare (command-palette onboarding, copy actions). Keep the
 * toaster chrome out of the critical shared path until the client hydrates.
 */
const Toaster = dynamic(
  () => import('react-hot-toast').then((m) => m.Toaster),
  { ssr: false },
);

export function LazyToaster() {
  return <Toaster />;
}
