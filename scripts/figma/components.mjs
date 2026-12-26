import { isDeepStrictEqual } from "node:util";

export const fileKey = "byPBTSedTYOO0AYwmIlncH";
const propName = key => key.split("#")[0];

// REST groups dimensions and edge weights. The contract uses Plugin API names.
function bindingsOf(node, variables) {
  const { size, individualStrokeWeights, rectangleCornerRadii, ...bindings } = node.boundVariables ?? {};
  if (size?.x) bindings.width = size.x;
  if (size?.y) bindings.height = size.y;
  for (const [key, value] of Object.entries(individualStrokeWeights ?? {})) {
    // Figma returns BORDER_TOP_WEIGHT on live nodes and top in the REST schema.
    const edge = key.match(/^BORDER_(TOP|RIGHT|BOTTOM|LEFT)_WEIGHT$/)?.[1].toLowerCase() ?? key;
    bindings["stroke" + edge[0].toUpperCase() + edge.slice(1) + "Weight"] = value;
  }
  for (const [corner, value] of Object.entries(rectangleCornerRadii ?? {})) {
    const [, side, edge] = corner.split("_");
    bindings[side.toLowerCase() + edge[0] + edge.slice(1).toLowerCase() + "Radius"] = value;
  }
  const result = {};
  for (const [key, value] of Object.entries(bindings)) {
    if (key === "effects" || key === "componentProperties") continue;
    const aliases = Array.isArray(value) ? value : [value];
    if (aliases.length) result[key] = aliases.map(v => variables[v.id]?.name ?? v.id).join(", ");
  }
  return result;
}

function layersOf(root) {
  const layers = new Map();
  const refs = {};
  function visit(node) {
    layers.set(node.id, node);
    for (const [field, prop] of Object.entries(node.componentPropertyReferences ?? {})) {
      refs[node.id + " " + (field === "componentId" ? "mainComponent" : field)] = propName(prop);
    }
    if (node.type !== "INSTANCE") node.children?.forEach(visit);
  }
  visit(root);
  return { layers, refs };
}

export function compareComponents(contracts, nodes, variables) {
  const errors = [];
  for (const [name, contract] of Object.entries(contracts)) {
    const owner = nodes[contract.id]?.document;
    if (!owner || !["COMPONENT", "COMPONENT_SET"].includes(owner.type)) {
      errors.push(name + " missing owner " + contract.id);
      continue;
    }
    function compare(group, expected, found) {
      for (const key of new Set([...Object.keys(expected), ...Object.keys(found)])) {
        if (!isDeepStrictEqual(expected[key], found[key])) {
          errors.push(name + " " + group + " " + key + " expected " + JSON.stringify(expected[key]) +
            ", found " + JSON.stringify(found[key]));
        }
      }
    }
    const properties = {};
    for (const [key, prop] of Object.entries(owner.componentPropertyDefinitions ?? {})) {
      if (Object.hasOwn(properties, propName(key))) errors.push(name + " ambiguous property " + key);
      properties[propName(key)] = prop.type === "VARIANT"
        ? { default: prop.defaultValue, options: [...(prop.variantOptions ?? [])].sort() }
        : prop.type;
    }
    compare("property", contract.properties, properties);
    const variants = owner.type === "COMPONENT" ? [owner] : owner.children.filter(n => n.type === "COMPONENT");
    if (variants.length !== contract.count) errors.push(name + " expected " + contract.count + " variants, found " + variants.length);
    const sample = nodes[contract.sample]?.document;
    if (!sample || !variants.some(v => v.id === contract.sample)) {
      errors.push(name + " missing sample " + contract.sample);
      continue;
    }
    compare("binding", contract.bindings, bindingsOf(sample, variables));
    const { layers, refs } = layersOf(sample);
    function checkBindings(group, node, expected) {
      const bindings = node ? bindingsOf(node, variables) : {};
      const picked = Object.fromEntries(Object.keys(expected).map(key => [key, bindings[key]]));
      compare(group, expected, picked);
    }
    for (const [id, expected] of Object.entries(contract.childBindings ?? {})) {
      checkBindings("child " + id, layers.get(id), expected);
    }
    for (const [id, expected] of Object.entries(contract.additionalBindings ?? {})) {
      const variant = nodes[id]?.document;
      if (!variant || !variants.some(v => v.id === id)) errors.push(name + " missing sample " + id);
      else checkBindings("sample " + id, variant, expected);
    }
    compare("layer", contract.references, refs);
  }
  return errors;
}
