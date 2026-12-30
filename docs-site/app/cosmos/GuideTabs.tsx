import { TabLine } from "./TabLine";

export function GuideTabs({
  label,
  prefix,
  className,
  results,
  active,
  setActive,
}: {
  label: string;
  prefix: string;
  className: string;
  results: { name: string; count?: number }[];
  active: number;
  setActive: (index: number) => void;
}) {
  return (
    <div className={className} role="tablist" aria-label={label}>
      {results.map(({ name, count }, index) => (
        <button
          key={name}
          role="tab"
          id={prefix + "-" + index}
          aria-controls={prefix + "-panel-" + index}
          aria-selected={active === index}
          tabIndex={active === index ? 0 : -1}
          onClick={() => setActive(index)}
          onKeyDown={(event) => {
            const next = (
              {
                ArrowLeft: (index + results.length - 1) % results.length,
                ArrowRight: (index + 1) % results.length,
                Home: 0,
                End: results.length - 1,
              } as Record<string, number>
            )[event.key];
            if (next === undefined) return;
            event.preventDefault();
            setActive(next);
            document.getElementById(prefix + "-" + next)?.focus();
          }}
        >
          {name}
          {count !== undefined && (
            <span className="cg-token-count text-site-secondary font-site-mono text-site-sm font-normal leading-[1.5] tabular-nums">
              {count}
              <span className="sr-only">
                {count === 1 ? " token" : " tokens"}
              </span>
            </span>
          )}
        </button>
      ))}
      <TabLine value={active} />
    </div>
  );
}
