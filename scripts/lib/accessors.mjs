// Negative primitive steps are renamed by mmt/rename-negative before export.
export const normalizeSegment = (key) => key.startsWith("-") ? `minus${key.slice(1)}` : key;

export function property(object, key) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)
    ? `${object}.${key}`
    : `${object}[${JSON.stringify(key)}]`;
}

export const jsAccessor = (parts) => parts.map(normalizeSegment).reduce(property, "tokens");
