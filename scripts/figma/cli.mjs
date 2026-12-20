import { audit } from "./audit.mjs";

// JSON escapes newlines and keeps Figma strings out of workflow commands.
try {
  const report = await audit(process.env.FIGMA_READ_TOKEN);
  console.log(JSON.stringify(report, null, 2));
  if (report.errors.length) {
    console.error(report.errors.length + " Figma differences. See the JSON report.");
    process.exitCode = 1;
  }
} catch (error) {
  console.error("Figma audit incomplete:", error.message);
  process.exitCode = 2;
}
