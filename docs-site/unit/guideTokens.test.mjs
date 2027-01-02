import { expect, test } from "vitest";
import examples from "../app/cosmos/tokens-hero/examples.json";
import cover from "../data/cosmos/cover.json";
import records from "../data/cosmos/guideTokens.json";
import tokens from "../data/tokens.json";

test("the Tokens chapter keeps its examples and every brand's alias chain", () => {
  const paths = new Set(records.map((record) => record.path));
  const requested = [
    ...Object.values(examples.guide),
    ...examples.scenes.flat(),
    ...examples.journey.flat(),
  ];
  for (const path of requested) expect(paths.has(path), path).toBe(true);
  expect(paths.size).toBeLessThan(tokens.all.length);
  const source = tokens.all.filter((token) => paths.has(token.path));
  expect(records).toStrictEqual(
    source.map(({ path, value, reference, copy }) => ({ path, value, reference, copy })),
  );
  for (const token of source) {
    for (const brand of tokens.brands) {
      const reference = brand.tokens[token.set + ":" + token.path]?.reference ?? token.reference;
      if (reference) expect(paths.has(reference), reference).toBe(true);
    }
  }
});

test("the cover supplies the guide's neighbouring swatches in palette order", () => {
  const fill = records.find((token) => token.path === examples.guide.button).reference;
  for (const brand of tokens.brands) {
    const role = brand.tokens["semantic:" + fill] ?? records.find((token) => token.path === fill);
    const prefix = role.reference.slice(0, role.reference.lastIndexOf(".") + 1);
    const ramp = (items) => items
      .filter((item) => item.path.startsWith(prefix))
      .map(({ path, value }) => ({ path, value }));
    expect(ramp(cover.tokens)).toStrictEqual(ramp(tokens.all));
  }
});
