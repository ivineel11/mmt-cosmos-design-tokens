import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

// The Timeless license permits embedding in a website. Keep the font out of Git.
const local = new URL("../public/fonts/TimelessSansVF.woff2", import.meta.url);
const output = new URL("../public/fonts/timeless.css", import.meta.url);
const source = "https://timeless.co/_next/static/immutable/media/TimelessSansVF-s.p.02a91p5yxldkb.woff2";
const digest = "353b3fbb75b8e9b927db12d520ff8d446d89c36897b47a90d70dbe36e9eeb23a";

async function download() {
  const response = await fetch(source, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Timeless Sans returned HTTP ${response.status}`);
  const font = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(font).digest("hex") !== digest) {
    throw new Error("Unexpected Timeless Sans checksum");
  }
  return font;
}

try {
  const font = existsSync(local) ? readFileSync(local) : await download();
  writeFileSync(output, `@font-face {
  font-family: "Timeless Sans";
  src: url("data:font/woff2;base64,${font.toString("base64")}") format("woff2");
  font-weight: 300 800;
  font-display: swap;
  font-variation-settings: "STYL" 100;
}\n`);
} catch (error) {
  if (process.env.VERCEL) throw error;
  console.warn("Using system fonts.", error.message);
  if (!existsSync(output)) writeFileSync(output, "");
}
