import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import ts from "typescript";
import contracts from "./components.json" with { type: "json" };
import { checkTemplate } from "./templates.mjs";

// Read public props from the component named in the Code Connect headers.
// The Input template also emits PhoneInput for the country selector.
const program = ts.createProgram(globSync("storybook/src/components/**/*.tsx"), {
  jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
});
const checker = program.getTypeChecker();
function propsFor(source) {
  const file = program.getSourceFile(source.match(/^\/\/ source=.*\/(storybook\/src\/components\/.*\.tsx)$/m)?.[1] ?? "");
  const component = source.match(/^\/\/ component=(\w+)$/m)?.[1];
  const props = new Set();
  function collect(module, name) {
    const symbol = module && checker.getSymbolAtLocation(module);
    const type = symbol && checker.getExportsOfModule(symbol).find(s => s.name === name + "Props");
    if (!type) throw Error("Cannot resolve " + name + "Props from Code Connect source");
    for (const prop of checker.getDeclaredTypeOfSymbol(type).getProperties()) props.add(prop.name);
  }
  collect(file, component);
  if (component === "Input") collect(program.getSourceFile("storybook/src/components/PhoneInput/PhoneInput.tsx"), "PhoneInput");
  return props;
}

const remaining = new Map(Object.entries(contracts));
const errors = [];
for (const path of globSync("storybook/src/components/**/*.figma.ts")) {
  if (path.includes("/Icon/")) continue; // Checked by generate-icon-code-connect.mjs.
  const name = basename(path, ".figma.ts");
  const contract = remaining.get(name);
  if (!contract) errors.push(path + " needs a unique component contract");
  else {
    remaining.delete(name);
    const source = readFileSync(path, "utf8");
    try {
      for (const message of checkTemplate(source, contract, propsFor(source))) errors.push(path + " " + message);
    } catch (error) {
      errors.push(path + " " + error.message);
    }
  }
}
for (const name of remaining.keys()) errors.push(name + " has no Code Connect template");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("Checked " + Object.keys(contracts).length + " component templates against Figma properties.");
