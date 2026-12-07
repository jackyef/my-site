import dynamic from 'next/dynamic';
import { NextPage } from 'next';

import { ErrorView } from '@/components/ErrorView/ErrorView';

interface Props {
  statusCode?: number;
}

// Match /404: keep the bouncing-duck motion chrome out of the shared error
// chunk that Next may pull into the main shell.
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

const Error: NextPage<Props> = ({ statusCode }) => {
  if (statusCode === 404) {
    return <Error404View />;
  }

  return <ErrorView statusCode={statusCode} />;
};

Error.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;

  return { statusCode };
};

export default Error;
