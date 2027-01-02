import { resolve } from "node:path";

export default {
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: resolve(__dirname, "../..") },
};
