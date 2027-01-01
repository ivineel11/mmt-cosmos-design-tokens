// A release can predate a platform file or remove it. Check the tree first
// so a failed git show for an existing file still fails the comparison.
export function snapshot(git, ref) {
  const files = new Set(git("ls-tree", "-r", "--name-only", ref, "--", "dist").split("\n"));
  const cache = new Map();
  return path => {
    if (path.startsWith("dist/") && !files.has(path)) return undefined;
    if (!cache.has(path)) cache.set(path, git("show", ref + ":" + path));
    return cache.get(path);
  };
}
