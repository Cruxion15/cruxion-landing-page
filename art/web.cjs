// Packs art/out into public/room. node web.cjs <folder with @gltf-transform/cli and sharp installed>
const { execFileSync: run } = require("child_process"), { join } = require("path"), tools = process.argv[2], sharp = require(join(tools, "node_modules/sharp")), out = join(__dirname, "out"), pub = join(__dirname, "../public/room");
(async () => {
  for (const f of ["room", "crux"]) run(join(tools, "node_modules/.bin/gltf-transform"), ["optimize", `${out}/${f}.glb`, `${pub}/${f}.glb`, "--compress", "meshopt", ...["simplify", "flatten", "join", "instance", "palette", "prune-attributes"].flatMap((k) => ["--" + k, "false"])]);
  for (const m of ["night", "day"]) await sharp(`${out}/env-${m}.png`).removeAlpha().webp({ quality: 88 }).toFile(`${pub}/env-${m}.webp`);
  await sharp(`${out}/wood.png`).removeAlpha().webp({ quality: 80, effort: 6 }).toFile(`${pub}/wood.webp`); for (const [tag, size] of [["", 2048], ["-s", 1024]]) await sharp(`${out}/art.png`).removeAlpha().resize(size).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(`${pub}/art${tag}.webp`);
  for (const m of ["night", "day"]) for (const g of ["big", "props", "gear", "lid", "far"]) for (const [tag, size] of g === "lid" ? [["", 256], ["-s", 256]] : [["", g === "far" ? 1024 : 2048], ["-s", g === "far" ? 512 : 1024]]) {
    // the median takes out render grain; the light itself is soft
    const i = await sharp(`${out}/${g}-${m}.png`).removeAlpha().median(g === "far" ? 1 : g === "big" ? 7 : 3).resize(size).webp({ quality: g === "far" ? 78 : 84, effort: 6, smartSubsample: true }).toFile(`${pub}/${g}-${m}${tag}.webp`); console.log(g, m, tag, Math.round(i.size / 1024) + " KB");
  }
})();
