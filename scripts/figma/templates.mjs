import ts from "typescript";
import { fileKey } from "./components.mjs";

const getters = {
  getString: "TEXT", getBoolean: "BOOLEAN", getInstanceSwap: "INSTANCE_SWAP",
  getSlot: "SLOT", getEnum: "VARIANT",
};

// Only the selected instance has this contract. Nested instances can have
// identically named properties with completely different options.
export function checkTemplate(source, contract, props) {
  const mapped = new Set();
  const errors = [];
  const file = ts.createSourceFile("template.ts", source, ts.ScriptTarget.Latest, true);
  const url = source.match(/^\/\/ url=(\S+)$/m)?.[1];
  if (!url?.startsWith("https://www.figma.com/design/" + fileKey + "/") ||
      new URL(url).searchParams.get("node-id")?.replace("-", ":") !== contract.id) {
    errors.push("expected Cosmos node " + contract.id);
  }
  function check(arg, type, mapping) {
    if (!arg || !ts.isStringLiteralLike(arg)) return;
    const name = arg.text;
    const property = contract.properties[name];
    if (type === "VARIANT" && property?.options) {
      mapped.add(name);
      if (!mapping || !ts.isObjectLiteralExpression(mapping)) {
        errors.push(name + " needs an explicit option map");
        return;
      }
      const keys = mapping.properties.map(p => p.name?.text).sort();
      if (JSON.stringify(keys) !== JSON.stringify(property.options)) {
        errors.push(name + " expects [" + property.options.join(", ") + "], found [" + keys.join(", ") + "]");
      }
    } else if (property !== type) errors.push(name + " is not a " + type + " property");
  }
  function visit(node) {
    if (ts.isCallExpression(node)) {
      const call = node.expression;
      const [first, second, third] = node.arguments;
      if (ts.isPropertyAccessExpression(call) && call.expression.getText(file) === "instance") {
        const type = getters[call.name.text];
        if (type) check(first, type, second);
      } else if (props && ts.isIdentifier(call) && ["str", "expr", "flag"].includes(call.text) &&
                 first && ts.isStringLiteralLike(first) && !props.has(first.text)) {
        errors.push("unknown React prop " + first.text);
      } else if (ts.isIdentifier(call) && call.text === "swapIcon" && first?.getText(file) === "instance") {
        check(second, "INSTANCE_SWAP");
        check(third, "BOOLEAN");
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  for (const [name, prop] of Object.entries(contract.properties)) {
    if (prop.options && !mapped.has(name) && !contract.parentVariants?.includes(name)) {
      errors.push("missing variant mapping for " + name);
    }
  }
  return errors;
}
