// Photographs every stop from the running page into public/room/stills. Shown before the 3D arrives, and instead of it where it cannot run.
// node stills.cjs <folder with sharp> <path to playwright-core> [address]
const { join } = require("path"), { mkdirSync } = require("fs"), sharp = require(join(process.argv[2], "node_modules/sharp")), { chromium } = require(process.argv[3]), out = join(__dirname, "../public/room/stills"); mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] });
  await Promise.all([["day", "light"], ["night", "dark"]].flatMap(([mood, colorScheme]) => [["wide", 1440, 900], ["tall", 430, 900]].map(async ([shape, width, height]) => {
    const p = await b.newPage({ viewport: { width, height }, colorScheme, deviceScaleFactor: shape === "tall" ? 2 : 1.5 }); await p.goto((process.argv[4] || "http://localhost:4520") + "/home"); await p.waitForFunction(() => window.room, null, { timeout: 40000 });
    await p.addStyleTag({ content: ".cx .hd,.cx .dim,.cx .tx,.cx .pin,.cx .say,.cx .ft,nextjs-portal{display:none!important}" }); await p.evaluate(() => window.room.tiles.forEach((t) => { t.visible = false; t.userData.shadow.visible = false; })); await p.waitForTimeout(2600);
    const ids = await p.$$eval("[data-scene]", (e) => e.map((x) => x.dataset.scene));
    for (let i = 0; i < ids.length; i++) { await p.evaluate((i) => { window.room.ringOn(false); const s = document.querySelectorAll("[data-scene]")[i]; scrollTo(0, s.getBoundingClientRect().top + scrollY + 2); }, i); await p.waitForTimeout(2600); await sharp(await p.screenshot()).webp({ quality: 72, effort: 6 }).toFile(`${out}/${ids[i]}-${mood}-${shape}.webp`); }
    await p.close();
  })));
  await b.close();
})();
