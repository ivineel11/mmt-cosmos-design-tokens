import source from "../../tokens/tokens.json";

// Check the explorer against the source, independently of the generated site data.
function countTokens(node: unknown): number {
  if (!node || typeof node !== "object") return 0;
  if ("value" in node && "type" in node) return 1;
  return Object.values(node).reduce((sum, child) => sum + countTokens(child), 0);
}

export const semanticCount = countTokens(source.semantic);
export const semanticColourCount = countTokens(source.semantic.color);
