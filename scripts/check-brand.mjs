// The site and the app must share one set of brand values. Usage: npm run check:brand -- <path to the app's look.css>
import { readFileSync } from "node:fs";
const app = process.argv[2] ?? "../../Cruxion/.claude/worktrees/fresh-look-2027/apps/web/src/components/look/look.css";
const vars = (css, from) => { const b = css.slice(css.indexOf(from)); return Object.fromEntries([...b.slice(0, b.indexOf("}")).matchAll(/(--[a-z0-9]+):([^;]+);/g)].map((m) => [m[1], m[2].trim()])); };
const a = readFileSync(app, "utf8"), s = readFileSync(new URL("../src/brand/tokens.css", import.meta.url), "utf8");
let bad = 0;
for (const [mode, x, y] of [["light", "\n.look {", "\n.cx {"], ["dark", "\n.look.dark", "\n.cx.dark"]]) {
  const A = vars(a, x), S = vars("\n" + s, y);
  for (const k in S) if (k in A && A[k] !== S[k]) { bad++; console.log(`${mode} ${k}: app ${A[k]}, site ${S[k]}`); }
}
console.log(bad ? `${bad} brand values differ` : "Brand matches the app"); process.exit(bad ? 1 : 0);
