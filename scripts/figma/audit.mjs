import { compareComponents, fileKey } from "./components.mjs";
import { compareVariables } from "./variables.mjs";
import contracts from "./components.json" with { type: "json" };
import source from "../../tokens/tokens.json" with { type: "json" };
import retired from "../../tokens/retired.json" with { type: "json" };

export async function audit(token, request = fetch) {
  if (!token) throw Error("Set FIGMA_READ_TOKEN with file_variables:read and file_content:read.");
  async function get(path) {
    const response = await request("https://api.figma.com/v1/files/" + fileKey + path, {
      method: "GET",
      headers: { "X-Figma-Token": token },
      redirect: "error",
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) throw Error("Figma GET " + path.split("?")[0] + " failed (HTTP " + response.status + ")");
    return response.json();
  }
  const { meta } = await get("/variables/local");
  const result = compareVariables(source, retired, meta);
  const owners = Object.values(contracts);
  // Limit the owner response to its immediate variants. Only fetch full
  // subtrees for the representative variants whose bindings we check.
  const ids = list => encodeURIComponent(list.join(","));
  const { nodes } = await get("/nodes?depth=1&ids=" + ids(owners.map(c => c.id)));
  const samples = await get("/nodes?ids=" + ids(owners.flatMap(c => [c.sample, ...Object.keys(c.additionalBindings ?? {})])));
  if (!nodes || !samples.nodes) throw Error("Incomplete Figma nodes response");
  const componentErrors = compareComponents(contracts, { ...nodes, ...samples.nodes }, meta.variables);
  return { ...result, errors: [...result.errors, ...componentErrors], components: owners.length };
}
