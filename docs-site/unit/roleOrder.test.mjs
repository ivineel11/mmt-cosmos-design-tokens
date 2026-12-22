import { expect, test } from "vitest";
import { colourRoles, roleHeading } from "../app/cosmos/roleOrder";

test("each heading appears once, so text-on-brand sits with the brand text", () => {
  for (const { id, tokens } of colourRoles) {
    const headings = tokens
      .map((token) => roleHeading(id, token.key))
      .filter((heading, i, all) => heading !== all[i - 1]);
    expect(headings, id).toEqual([...new Set(headings)]);
  }
  const text = colourRoles.find((role) => role.id === "text").tokens.map((t) => t.key);
  expect(text.indexOf("text-on-brand")).toBeGreaterThan(text.indexOf("text-brand-pressed"));
  expect(text.indexOf("text-on-brand")).toBeLessThan(text.indexOf("text-info"));
});
