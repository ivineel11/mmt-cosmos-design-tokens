import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { InverseSection, Matrix } from "../storybook-helpers";
import { SearchBar } from "./SearchBar";

const meta = {
  title: "Components/SearchBar",
  component: SearchBar,
  args: { size: "md", surface: "default", placeholder: "Search hotels, flights, holidays", disabled: false },
} satisfies Meta<typeof SearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const width = { width: "var(--spacing-320)" } as const;

export const Playground: Story = {
  args: { trailingIcon: "mic", trailingIconLabel: "Search by voice", onTrailingIconClick: () => {} },
  decorators: [(Story) => <div style={width}>{Story()}</div>],
};

const ROWS = ["medium", "small", "medium back", "small back"] as const;
const COLUMNS = ["empty", "filled", "disabled"] as const;

function Cell({ row, column, surface }: { row: (typeof ROWS)[number]; column: (typeof COLUMNS)[number]; surface: "default" | "inverse" }) {
  return (
    <div style={width}>
      <SearchBar
        size={row.startsWith("small") ? "sm" : "md"}
        surface={surface}
        placeholder="Placeholder"
        defaultValue={column === "filled" ? "Query" : undefined}
        disabled={column === "disabled"}
        onBack={row.endsWith("back") ? () => {} : undefined}
        trailingIcon="mic"
        trailingIconLabel="Search by voice"
        onTrailingIconClick={() => {}}
      />
    </div>
  );
}

/**
 * Size and Leading at rest, with a query (Filled) and disabled. Hover, press and click into a bar
 * for Hover, Pressed and Active; type into it for Typing, where Clear replaces the mic.
 */
export const States: Story = {
  render: () => <Matrix rows={ROWS} columns={COLUMNS} cell={(row, column) => <Cell row={row} column={column} surface="default" />} />,
};

/** The Inverse surface: a solid white pill over a dark header or a hero photo. */
export const Inverse: Story = {
  render: () => (
    <InverseSection>
      <Matrix inverse rows={ROWS} columns={COLUMNS} cell={(row, column) => <Cell row={row} column={column} surface="inverse" />} />
    </InverseSection>
  ),
};

function SearchScreen() {
  const [query, setQuery] = useState("Goa beach");
  const [submitted, setSubmitted] = useState<string>();
  return (
    <div style={{ display: "grid", gap: "var(--space-xs)" }}>
      <SearchBar
        aria-label="Search stays"
        placeholder="City, hotel or area"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onBack={() => setQuery("")}
        onSearch={setSubmitted}
      />
      {submitted !== undefined && <span style={{ font: "var(--body-small-regular-font-weight) var(--body-small-regular-font-size) var(--body-small-regular-font-family)", color: "var(--color-text-secondary)" }}>Searched for {submitted || "nothing"}</span>}
    </div>
  );
}

/** Back arrow, Cancel beside the active bar (click into it), and Enter to search. */
export const Slots: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-md)", ...width }}>
      <SearchScreen />
      <SearchBar size="sm" aria-label="Search cities" placeholder="Search cities" onCancel={() => {}} />
      <SearchBar size="sm" aria-label="Search results" defaultValue="Hotels in North Goa" onBack={() => {}} />
    </div>
  ),
};

/** The spec examples with realistic copy. */
export const Examples: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--space-7xl)", alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ display: "grid", gap: "var(--space-md)", ...width }}>
        <SearchBar aria-label="Search hotels, flights, holidays" placeholder="Search hotels, flights, holidays" trailingIcon="mic" trailingIconLabel="Search by voice" onTrailingIconClick={() => {}} />
        <SearchScreen />
        <SearchBar size="sm" aria-label="Search cities" defaultValue="Mumbai" onCancel={() => {}} />
      </div>
      <InverseSection>
        <div style={{ display: "grid", gap: "var(--space-md)", ...width }}>
          <SearchBar surface="inverse" aria-label="Where do you want to go?" placeholder="Where do you want to go?" trailingIcon="mic" trailingIconLabel="Search by voice" onTrailingIconClick={() => {}} />
          <SearchBar surface="inverse" aria-label="Search stays" placeholder="City, hotel or area" onCancel={() => {}} />
        </div>
      </InverseSection>
    </div>
  ),
};
