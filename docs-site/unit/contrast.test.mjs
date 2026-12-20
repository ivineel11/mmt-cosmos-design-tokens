import { expect, test } from "vitest";
import { contrastRatio } from "../scripts/contrast.mjs";

test("contrast covers the WCAG range and accepts shorthand colours", () => {
  expect(contrastRatio("#000", "#ffffff")).toBe(21);
  expect(contrastRatio("#abc", "#AABBCC")).toBe(1);
});

test("contrast is symmetric on either side of the AA threshold", () => {
  expect(contrastRatio("#777", "#fff")).toBe(4.48);
  expect(contrastRatio("#fff", "#777")).toBe(4.48);
  expect(contrastRatio("#767676", "#fff")).toBe(4.54);
});
