import { SearchField } from "@/components/ui/input";
import { useMemo, useState } from "react";
import {
  PLATFORMS,
  type BrandData,
  type FlatToken,
  type Platform,
} from "@/lib/types";
import { SelectItem } from "@/components/ui/select";
import { GuideSelect } from "./GuideSelect";
import { matches } from "./matchToken";

export type PlatformProps = {
  platform: Platform;
  onPlatform: (platform: Platform) => void;
};

export function useTokenFilter(
  tokens: FlatToken[],
  brand: BrandData | undefined,
  { platform, onPlatform }: PlatformProps,
  focused?: { path: string; topic: string },
) {
  const [limit, more] = useState(35);
  const [filter, refine] = useState("");
  const resolved = useMemo(
    () =>
      !brand
        ? tokens
        : tokens.map((t) => {
            const override = brand.tokens[t.set + ":" + t.path];
            return override ? { ...t, ...override } : t;
          }),
    [tokens, brand],
  );
  const content = resolved.filter((t) =>
    focused ? t.path === focused.path : matches(t, filter),
  );
  const controls = (
    <div className="cg-row cg-token-controls mb-site-md flex items-center justify-between gap-site-md">
      {focused ? (
        <a href={"#" + focused.topic}>← All tokens</a>
      ) : (
        <SearchField
          aria-label="Filter tokens"
          value={filter}
          onChange={(e) => {
            refine(e.target.value);
            more(35);
          }}
          placeholder={
            "Filter " + content.length.toLocaleString("en-US") + " tokens"
          }
        />
      )}
      <GuideSelect
        label="Platform"
        value={platform}
        onValueChange={(value) => onPlatform(value as Platform)}
      >
        {PLATFORMS.map(({ id, label }) => (
          <SelectItem key={id} value={id}>
            {label}
          </SelectItem>
        ))}
      </GuideSelect>
    </div>
  );
  return { resolved, content, filter: filter.trim(), controls, limit, more };
}
