// Google Fonts sometimes returns font URLs with no file ending. next/font reads the
// ending without checking and crashes the build ("Cannot read properties of null (reading '1')").
// We always ask for woff2, so use that when the ending is missing.
// Delete this once the installed Next.js handles it.
import { createRequire } from "node:module";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";

const require = createRequire(process.cwd() + "/package.json");
const file = require.resolve("next/dist/compiled/@next/font/dist/google/loader.js");
const before = "/\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1]";
const after = "(/\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl) || [, 'woff2'])[1]";
const src = readFileSync(file, "utf8");
if (!src.includes(after)) {
  if (!src.includes(before)) throw new Error("fix-next-font: Next.js changed, check if this fix is still needed");
  unlinkSync(file); // pnpm hard-links files to its shared store; do not edit that copy
  writeFileSync(file, src.replace(before, () => after));
}
