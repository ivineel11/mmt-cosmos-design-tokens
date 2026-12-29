import type { ComponentProps } from "react";
import { Search } from "lucide-react";

// Adapted from shadcn/ui New York Input. See shadcn-LICENSE.md.
export function Input({ type, ...props }: ComponentProps<"input">) {
  return <input type={type} data-slot="input" {...props} />;
}

export function SearchInput(props: Omit<ComponentProps<"input">, "type">) {
  return (
    <Input
      type="search"
      name="search"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      enterKeyHint="search"
      {...props}
    />
  );
}

/** Standalone filter. Compound search boxes can compose SearchInput directly. */
export function SearchField({
  className,
  ...props
}: ComponentProps<typeof SearchInput>) {
  return (
    <span data-slot="search-root" className={className}>
      <Search size={17} aria-hidden />
      <SearchInput {...props} />
    </span>
  );
}
