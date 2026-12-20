import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

// Include the shared Storybook sources used by the Cosmos playgrounds.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  agentRules: false,
  devIndicators: false,
  turbopack: { root: dirname(dirname(fileURLToPath(import.meta.url))) },
};

export default nextConfig;
