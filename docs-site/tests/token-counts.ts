import source from "../../tokens/tokens.json";

// Check the UI against the source, independently of the generated site data.
function countTokens(node: unknown, type?: string): number {
  if (!node || typeof node !== "object") return 0;
  if ("value" in node && "type" in node) {
    return type === undefined || node.type === type ? 1 : 0;
  }
  return Object.values(node).reduce(
    (sum, child) => sum + countTokens(child, type),
    0,
  );
}

export const primitiveCount = countTokens(source.primitives);
export const semanticCount = countTokens(source.semantic);
export const semanticColourCount = countTokens(source.semantic.color);
export const componentCount = countTokens(source.component);
export const buttonCount = countTokens(source.component.button);
export const componentColourCount = countTokens(source.component, "color");
