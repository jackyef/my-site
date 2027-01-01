interface Props {
  query: string;
  userSubmittedQuery: string;
}

export const HighlightedQuery = ({ query, userSubmittedQuery }: Props) => {
  const terms = userSubmittedQuery.trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return <>{query}</>;
  const pattern = terms
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  return (
    <>
      {query.split(new RegExp('(' + pattern + ')', 'gi')).map((text, index) =>
        index % 2 ? (
          <mark
            key={index}
            className="rounded-xs bg-(--color-accent-tint) text-inherit"
          >
            {text}
          </mark>
        ) : (
          text
        ),
      )}
    </>
  );
};
