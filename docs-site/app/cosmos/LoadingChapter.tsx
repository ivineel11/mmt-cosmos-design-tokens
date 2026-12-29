// The server preview is selected by :target before the hash router starts.
// Keep the heading's line breaks and position identical through hydration.
export function DirectoryHeading({ preview = false }) {
  const Heading = preview ? "div" : "h1";
  return (
    <div className="cg-title">
      <Heading
        role={preview ? "heading" : undefined}
        aria-level={preview ? 1 : undefined}
        className="text-[clamp(2.5rem,4vw,4rem)] leading-[1.08] font-bold site-mobile:text-[2.25rem] site-small:text-[2rem]"
      >
        All components
      </Heading>
      <p className="leading-[1.36] text-site-secondary">
        Choose a component to try its variants, see when to use it and inspect
        its tokens.
      </p>
    </div>
  );
}

export function ExplorerHeading({ preview = false, graph = false }) {
  const Heading = preview ? "div" : "h1";
  return (
    <div className="ex-heading" data-graph={graph}>
      <Heading
        role={preview ? "heading" : undefined}
        aria-level={preview ? 1 : undefined}
        className="text-[clamp(2.125rem,3.5vw,3.5rem)] font-bold leading-[1.1]"
      >
        Token Explorer
      </Heading>
      <p className="text-site-secondary text-site-xl leading-[1.45] mbs-2.5">
        {graph
          ? "Explore how tokens connect across the system."
          : "Find the right token for your design."}
      </p>
    </div>
  );
}

export function LoadingChapter({
  title,
  grid,
}: {
  title: string;
  grid: boolean;
}) {
  return (
    <div className="cg-pending" role="status">
      <span className="sr-only">Loading {title}…</span>
      {grid ? (
        <div className="ci @container" aria-hidden>
          <div className="ci-tools flex flex-wrap items-center mb-7 justify-between gap-site-md">
            <div className="ci-search h-12 w-[min(26rem,52%)] rounded-site-field bg-site-surface" />
            <div className="ms-auto h-12 w-44 @max-[32rem]:h-13 rounded-site-pill bg-site-surface" />
          </div>
          <div className="ci-placeholders grid grid-cols-4 gap-x-site-xl gap-y-12 pt-site-md">
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={i}
                className="aspect-video rounded-[5.5%/9.78%] bg-site-surface mb-9.5 @max-[32rem]:mb-10"
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="cg-loading" aria-hidden>
          <div className="h-3 w-40 rounded-site-sm bg-site-picked" />
          <div className="mt-site-md h-3 max-w-xl rounded-site-sm bg-site-surface" />
          <div className="mt-site-sm h-3 max-w-sm rounded-site-sm bg-site-surface" />
        </div>
      )}
    </div>
  );
}
