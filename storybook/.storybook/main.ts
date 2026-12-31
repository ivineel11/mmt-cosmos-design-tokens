import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  // Vite bundles Rubik through the preview stylesheet. Include both font licences.
  staticDirs: [
    "lato.css", "lato-OFL.txt", "lato-400.woff2", "lato-400-italic.woff2",
    "lato-700.woff2", "lato-800.woff2", "lato-800-extended.woff2", "lato-900.woff2",
    "rubik-OFL.txt",
  ].map(file => ({ from: `../../docs-site/public/fonts/${file}`, to: `/fonts/${file}` })),
  addons: [
    // GitHub-flavoured Markdown, so MDX pages can use Markdown tables.
    { name: "@storybook/addon-docs", options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    "@storybook/addon-a11y",
  ],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // Token CSS and token data live outside this package
  // (dist/web and docs-site/data).
  viteFinal: (vite) => ({
    ...vite,
    build: {
      ...vite.build,
      // PhoneInput uses 4:3 flags. Keep the unused square set out of the shared form CSS.
      assetsInlineLimit: (file) => file.includes("/flag-icons/flags/1x1/") ? false : undefined,
    },
    server: { ...vite.server, fs: { ...vite.server?.fs, allow: [repoRoot] } },
  }),
};

export default config;
