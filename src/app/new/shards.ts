/** Tiles that meet, crack and fall. Matter.js does the falling; it loads after the page is up and sleeps when nothing moves. */
import type { Body as B } from "matter-js";
export interface Shards { crash: (a: DOMRect, b: DOMRect, na: number, nb: number, tone: string[], done: () => void) => void; clear: () => void; stop: () => void }

export async function makeShards(canvas: HTMLCanvasElement): Promise<Shards> {
  const { default: M } = await import("matter-js");
  const engine = M.Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.6, scale: 0.001 } }), ctx = canvas.getContext("2d")!;
  let W = 0, H = 0, raf = 0, last = 0, fade = 1, clearing = false, edges: B[] = [];
  const bits: { b: B; c: string }[] = [], fly: { a: DOMRect; b: DOMRect; na: number; nb: number; t: number; tone: string[]; done: () => void }[] = [];
  const size = () => {
    const d = Math.min(2, devicePixelRatio); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    M.Composite.remove(engine.world, edges);
    edges = [M.Bodies.rectangle(W / 2, H + 28, W * 2, 60, { isStatic: true }), M.Bodies.rectangle(-30, H / 2, 60, H * 3, { isStatic: true }), M.Bodies.rectangle(W + 30, H / 2, 60, H * 3, { isStatic: true })];
    M.Composite.add(engine.world, edges);
  };
  size(); addEventListener("resize", size);
  const card = (x: number, y: number, w: number, n: number, r: number, tone: string[]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = tone[0]; ctx.beginPath(); ctx.roundRect(-w / 2, -w / 2, w, w, 12); ctx.fill();
    ctx.fillStyle = tone[1]; ctx.font = `500 ${w * 0.46}px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(n), 0, w * 0.03); ctx.restore();
  };
  const tick = (now: number) => {
    const dt = Math.min(32, now - (last || now)); last = now;
    ctx.clearRect(0, 0, W, H);
    for (let i = fly.length - 1; i >= 0; i--) {
      const f = fly[i], w = f.a.width, k = Math.min(1, (f.t += dt) / 360), back = -0.18 * Math.sin(Math.PI * Math.min(1, k * 2)) * (k < 0.5 ? 1 : 0), e = k * k * k + back;
      const mx = (f.a.left + f.b.left + w) / 2, my = Math.min(f.a.top, f.b.top) - w * 0.2, way = f.a.left < f.b.left ? 1 : -1;
      const at = (r: DOMRect, side: number): [number, number] => { const x = r.left + w / 2, y = r.top + w / 2; return [x + (mx - side * w * 0.44 - x) * e, y + (my - y) * Math.max(0, e)]; };
      const [ax, ay] = at(f.a, way), [bx, by] = at(f.b, -way);
      card(ax, ay, w, f.na, way * k * 0.12, f.tone); card(bx, by, w, f.nb, -way * k * 0.12, f.tone);
      if (k === 1) {
        for (let s = 0; s < 16; s++) {
          const r = w * (0.11 + Math.random() * 0.15), side = s % 2 ? 1 : -1;
          const b = M.Bodies.polygon(mx + side * w * 0.2 + (Math.random() - 0.5) * w * 0.4, my + (Math.random() - 0.5) * w * 0.7, 3, r, { restitution: 0.38, friction: 0.4, density: 0.002, angle: Math.random() * 6 });
          M.Body.setVelocity(b, { x: side * (1 + Math.random() * 6), y: -3 - Math.random() * 7 }); M.Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4);
          M.Composite.add(engine.world, b); bits.push({ b, c: f.tone[2 + (s % (f.tone.length - 2))] });
        }
        fly.splice(i, 1); f.done();
      }
    }
    M.Engine.update(engine, dt || 16);
    if (clearing && (fade -= dt / 260) <= 0) { bits.forEach(({ b }) => M.Composite.remove(engine.world, b)); bits.length = 0; clearing = false; fade = 1; }
    ctx.globalAlpha = Math.max(0, fade);
    for (const { b, c } of bits) { ctx.fillStyle = c; ctx.beginPath(); b.vertices.forEach((v, i) => (i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y))); ctx.fill(); }
    ctx.globalAlpha = 1;
    raf = fly.length || clearing || bits.some(({ b }) => !b.isSleeping) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  return {
    crash: (a, b, na, nb, tone, done) => { fly.push({ a, b, na, nb, t: 0, tone, done }); wake(); },
    clear: () => { if (bits.length && !clearing) { clearing = true; wake(); } },
    stop: () => { cancelAnimationFrame(raf); removeEventListener("resize", size); M.Engine.clear(engine); },
  };
}
