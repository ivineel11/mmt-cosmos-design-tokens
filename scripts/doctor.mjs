import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

function check(ok, label, remedy) {
  console.log(ok ? `OK  ${label}` : `ERR ${label} — ${remedy}`);
  if (!ok) process.exitCode = 1;
}

const major = readFileSync(".nvmrc", "utf8").trim();
check(process.versions.node.split(".")[0] === major, `Node ${process.version}`, `Use Node ${major} (nvm install && nvm use).`);
check(spawnSync("git", ["--version"]).status === 0, "Git", "Install Git and add it to PATH.");

for (const dir of [".", "docs-site", "storybook"]) {
  const { dependencies, devDependencies } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const missing = Object.keys({ ...dependencies, ...devDependencies })
    .filter((name) => !existsSync(join(dir, "node_modules", name, "package.json")));
  check(!missing.length, `${dir === "." ? "Root" : dir} dependencies`, `Missing ${missing.join(", ")}. Run npm run setup.`);
}
