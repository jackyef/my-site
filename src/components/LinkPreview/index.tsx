import { useUrlMetadata } from './useUrlMetadata';

interface Props {
  href: string;
}

export const LinkPreview = ({ href }: Props) => {
  const { data, isLoading, isError } = useUrlMetadata(href);

  if (isError) return null;

  if (!data || isLoading) {
    return (
      <span
        className="flex flex-col gap-2 w-[300px] max-w-full mx-auto rounded-2xl p-3 bg-(--color-bg-panel) shadow-md text-sm font-normal"
        style={{
          transformOrigin: 'var(--radix-tooltip-content-transform-origin)',
        }}
        aria-busy="true"
      >
        <span className="rounded-lg h-[150px] w-full bg-(--color-bg-hover) animate-skeleton" />
        <span className="h-4 w-3/5 rounded bg-(--color-bg-hover) animate-skeleton" />
        <span className="h-3 w-full rounded bg-(--color-bg-hover) animate-skeleton" />
        <span className="h-3 w-4/5 rounded bg-(--color-bg-hover) animate-skeleton" />
      </span>
    );
  }

  return (
    <span
      className="flex flex-col gap-2 w-[300px] max-w-full mx-auto rounded-2xl p-3 bg-(--color-bg-panel) shadow-md text-sm font-normal animate-[pop-in_0.3s_both]"
      style={{
        transformOrigin: 'var(--radix-tooltip-content-transform-origin)',
      }}
    >
      <span className="rounded-lg h-[150px] w-full mb-0.5 bg-(--color-bg-hover) overflow-hidden flex items-center justify-center">
        {Boolean(data.image) ? (
          <img
            src={data.image}
            alt={String(data.title || data.siteName || '')}
            className="rounded-lg h-[150px] object-contain w-full"
            height={150}
            loading="lazy"
          />
        ) : null}
      </span>
      <span className="text-[14px] font-bold text-(--color-ink)">
        {data.title}
      </span>
      <span className="text-(--color-ink-3)">{data.description}</span>
    </span>
  );
};
