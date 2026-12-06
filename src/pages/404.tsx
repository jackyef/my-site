import dynamic from 'next/dynamic';

// Keep the bouncing-duck motion chrome out of any shared error chunk that
// might get pulled into the main shell; 404 is its own route either way.
const Error404View = dynamic(
  () =>
    import('@/components/ErrorView/Error404View').then((m) => m.Error404View),
  {
    loading: () => (
      <div className="page-pad flex min-h-[50vh] items-center justify-center">
        <p className="text-(--color-ink-3)">Page not found</p>
      </div>
    ),
  },
);

const Error404Page = () => {
  return <Error404View />;
};

export default Error404Page;
