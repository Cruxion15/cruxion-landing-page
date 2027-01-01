// Films the page frame by frame, so the video is smooth whatever the machine is doing.
// node film.cjs <path to playwright-core> out.mp4 hero|all width height light|dark [address]
const { spawn } = require("child_process"), { chromium } = require(process.argv[2]), [, , , out, what, W, H, look, at = "http://localhost:4520"] = process.argv, FPS = 30;
(async () => {
  const b = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu"] }), tall = +W < +H, p = await b.newPage({ viewport: { width: +W, height: +H }, colorScheme: look, deviceScaleFactor: tall ? 2 : 1.5, isMobile: tall, hasTouch: tall });
  await p.clock.install(); await p.goto(at + "/home"); for (let i = 0; i < 300 && !(await p.evaluate(() => !!window.room)); i++) { await p.clock.runFor(33); await p.waitForTimeout(30); }
  await p.addStyleTag({ content: "#hand{position:fixed;z-index:99;left:0;top:0;width:28px;height:28px;border-radius:50%;background:#fff9;border:3px solid #171B36;margin:-14px;pointer-events:none}" });
  await p.evaluate(() => { const h = document.createElement("i"); h.id = "hand"; document.querySelector(".cx").append(h); });
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", FPS, "-c:v", "mjpeg", "-i", "-", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
  let hx = W * 0.5, hy = H * 0.9, y = 0; const ease = (u) => u * u * (3 - 2 * u);
  const frame = async () => { await p.evaluate(([x, y, s]) => { document.getElementById("hand").style.transform = `translate(${x}px,${y}px)`; scrollTo(0, s); }, [hx, hy, y]); await p.clock.runFor(1000 / FPS); const f = await p.screenshot({ type: "jpeg", quality: 90 }); if (!ff.stdin.write(f)) await new Promise((r) => ff.stdin.once("drain", r)); };
  const wait = async (s) => { for (let i = 0; i < s * FPS; i++) await frame(); };
  const tap = async (sel, after = 0.3) => { const r = await p.locator(sel).first().boundingBox(), a = hx, c = hy, tx = r.x + r.width / 2, ty = r.y + r.height / 2; for (let i = 1; i <= 16; i++) { hx = a + (tx - a) * ease(i / 16); hy = c + (ty - c) * ease(i / 16); await frame(); } await p.evaluate((s) => document.querySelector(s).click(), sel); await wait(after); };
  const to = async (i, part, s) => { const a = y, z = await p.evaluate(([i, part]) => { const e = document.querySelectorAll("[data-scene]")[i]; return e.getBoundingClientRect().top + scrollY + part * (e.offsetHeight - innerHeight); }, [i, part]); for (let k = 1; k <= s * FPS; k++) { y = a + (z - a) * ease(k / (s * FPS)); await frame(); } };
  await wait(1.6); await tap(".tile:nth-child(1)"); await tap(".tile:nth-child(2)", 1.9); await tap(".tile:nth-child(3)"); await tap(".tile:nth-child(5)", 2); await to(1, 0.05, 1.8); await wait(0.6); if (!tall) await to(1, 0.61, 3); await to(1, 0.97, 6); await wait(0.9);
  if (what === "all") {
    await to(2, 0.3, 1.8); await wait(2.2); await to(3, 0.3, 2); await wait(0.5); await tap(".sc-bench .btn.line", 2.6); await tap(".sc-bench .btn.next", 1.2); await tap(".sc-bench .btn.next", 1.4);
    await to(4, 0.2, 2.2); for (const n of [3, 6, 8]) await tap(`.spine:nth-child(${n}) button`, 0.7); await to(5, 0.3, 2.2); await tap(".day:nth-child(4) button", 1.6); await to(6, 0.4, 2.4); await wait(1.6); await to(7, 0.5, 2.8); await wait(2);
  }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await b.close();
})();
