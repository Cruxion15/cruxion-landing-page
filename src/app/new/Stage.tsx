"use client";
/**
 * The hero is two heavy walls with Crux standing on the join. Cross the tiles out by hand, then Crux pushes the
 * page itself open and the same numbers run through the real code. Scroll is the only clock, so it also runs backwards.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ArrowDown, ArrowRight } from "@/brand/icons";
import { CruxRig, bindRig, type Pose, type XY } from "@/brand/CruxRig";
import { DEEP_WALL, Facets, LIGHT_WALL } from "@/brand/Facets";
import { CODE, NUMS, cancels, finished, push, trace } from "./logic";
import type { Shards } from "./shards";
import { START, COLLEGES } from "./links";

const STEPS = trace(NUMS), TONE = ["#FFFFFF", "#171B36", "#FFFFFF", "#E1E7FF", "#A9BAFF", "#8DA2F0"];
const LEN = { rest: 0.06, push: 0.95, hop: 0.3, step: 0.15, tail: 0.3 };
const TALL = LEN.rest + LEN.push + LEN.hop + LEN.step * STEPS.length + LEN.tail;
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A value on a spring: everything Crux does passes through these, so nothing snaps. */
class Spring {
  v = 0;
  constructor(public x: number) {}
  to(t: number, k: number, c: number, dt: number) { for (let i = 0; i < 4; i++) { this.v += (k * (t - this.x) - c * this.v) * (dt / 4); this.x += this.v * (dt / 4); } return this.x; }
}
type Act = { kind: "rest" | "wave" | "point" | "clap" | "hold" | "no"; at: number; to?: XY };

export function Stage() {
  const root = useRef<HTMLElement>(null), rig = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null), held = useRef<HTMLSpanElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]), shards = useRef<Shards | null>(null);
  const act = useRef<Act>({ kind: "rest", at: 0 }), kick = useRef<(power: number) => void>(() => {}), ripple = useRef<(x: number, y: number) => void>(() => {});
  const goTo = useRef<(where: "code" | number) => void>(() => {});
  const [gone, setGone] = useState<boolean[]>(() => NUMS.map(() => false)), [picked, setPicked] = useState<number | null>(null);
  const [same, setSame] = useState(false), [busy, setBusy] = useState(false), [step, setStep] = useState(0);
  const left = NUMS.filter((_, i) => !gone[i]), won = finished(left), pairs = gone.filter(Boolean).length / 2, winner = left[0];
  const wonRef = useRef(false);
  useEffect(() => { wonRef.current = won; }, [won]);

  const say = won ? { h: `${winner} is left.`, p: "You just solved Majority Element, a real interview question." }
    : same ? { h: "Those two match.", p: "Pick a number that is different." }
    : picked !== null ? { h: `Now one that is not a ${NUMS[picked]}.`, p: "Different numbers cross each other out." }
    : pairs ? { h: "One pair gone.", p: "Do it again until one kind is left." }
    : { h: "Tap two different numbers.", p: "Each pair disappears. What is left?" };
  if (pairs > 1 && !won && picked === null && !same) say.h = `${pairs} pairs gone.`;

  const tap = (i: number) => {
    if (busy || gone[i] || won) return;
    const r = tiles.current[i]!.getBoundingClientRect(), to: XY = [r.left + r.width / 2, r.top + r.height / 2], now = performance.now();
    if (picked === null || picked === i) { setSame(false); setPicked(picked === i ? null : i); act.current = { kind: "point", at: now, to }; return; }
    if (!cancels(NUMS[picked], NUMS[i])) { setSame(true); act.current = { kind: "no", at: now, to }; return; }
    const a = tiles.current[picked]!.getBoundingClientRect(), na = NUMS[picked], next = gone.map((g, k) => g || k === i || k === picked);
    setBusy(true); setSame(false); setPicked(null); setGone(next);
    act.current = { kind: "clap", at: now, to };
    const done = () => {
      setBusy(false); kick.current(0.9); ripple.current(to[0], to[1]);
      const rest = NUMS.filter((_, k) => !next[k]);
      if (finished(rest)) {
        const last = tiles.current[next.lastIndexOf(false)]!.getBoundingClientRect();
        act.current = { kind: "hold", at: performance.now(), to: [last.left + last.width / 2, last.top + last.height / 2] };
      }
    };
    if (shards.current) shards.current.crash(a, r, na, NUMS[i], TONE, done); else setTimeout(done, 200);
  };
  const again = () => { setGone(NUMS.map(() => false)); setPicked(null); act.current = { kind: "wave", at: performance.now() }; shards.current?.clear(); };

  useIso(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    const el = root.current!, $ = (q: string) => el.querySelector<HTMLElement>(q)!;
    const stage = $(".cx-stage"), wallA = $(".cx-wall.a"), wallB = $(".cx-wall.b"), scene = $(".cx-code"), head = document.querySelector<HTMLElement>(".cx-head"), tray = $(".cx-tray"), copy = $(".cx-copy");
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, draw = bindRig(rig.current!), clock = { y: 0 };
    let W = 0, H = 0, tall = false, s = 1, cx = 0, foot = 0, frames = push([400, 400]), small = 0.3, spots: XY[] = [];

    const measure = () => {
      W = stage.clientWidth; H = stage.clientHeight; tall = W < 900;
      const seam = parseFloat(getComputedStyle(stage).getPropertyValue("--seam")) / 100, slant = tall ? 16 : 48;
      s = (tall ? Math.min(164, H * 0.195) : Math.min(420, H * 0.42, W * 0.25)) / 200;
      cx = tall ? W - 84 : W * seam; foot = tall ? H * seam + 78 : H * 0.8;
      frames = push(tall ? [(H * seam + slant + 90) / s, (H * (1 - seam) + slant) / s] : [(cx + slant) / s, (W - cx + slant) / s]);
      const box = stage.getBoundingClientRect();
      const lines = Array.from(el.querySelectorAll<HTMLElement>(".cx-line")).map((l) => l.getBoundingClientRect());
      small = (tall ? 58 : 104) / 200;
      spots = STEPS.map(({ line }) => { const r = lines[line - 1]; return tall ? [r.right - box.left - 34, r.bottom - box.top] : [r.left - box.left - 58, r.bottom - box.top + 4]; });
    };
    measure();

    // Facets answer to weight and to the pointer.
    const walls = [wallA, wallB].map((w) => Array.from(w.querySelectorAll<SVGPathElement>("path")).map((p) => ({ p, c: p.dataset.c!.split(",").map(Number) })));
    ripple.current = (x, y) => { if (!calm) walls.flat().forEach(({ p, c }) => { const d = Math.hypot(c[0] * W - x, c[1] * H - y); if (d < W * 0.5) p.animate([{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 520, delay: d * 0.7, easing: "ease-out" }); }); };

    const sp = { hl: [new Spring(40), new Spring(140)], hr: [new Spring(160), new Spring(140)], lean: new Spring(0), squash: new Spring(0), gx: new Spring(0), gy: new Spring(0), hx: new Spring(0), hy: new Spring(0) };
    let up = calm ? 0 : 520, vUp = 0, landed = calm, squeeze = 0, shown = -1, open: string | null = null, tileOn = false, seen = -1, hopFrom: XY = [0, 0], hopAt = 0, mouse: XY | null = null;
    kick.current = (p) => { sp.squash.v += p * 3.2; squeeze = performance.now() + 240; };
    if (calm) act.current = { kind: "point", at: 0 };

    const render = (_t: number, ms: number) => {
      const now = performance.now(), dt = Math.min(0.034, ms / 1000), y = clock.y / H;
      const pushAt = (y - LEN.rest) / LEN.push, hopK = Math.max(0, Math.min(1, (y - LEN.rest - LEN.push) / LEN.hop));
      const run = (y - LEN.rest - LEN.push - LEN.hop) / LEN.step, i = Math.max(0, Math.min(STEPS.length - 1, Math.floor(run)));
      const f = frames[Math.max(0, Math.min(frames.length - 1, Math.round(pushAt * (frames.length - 1))))], pushing = pushAt > 0;
      const past = Math.max(0, window.scrollY - el.offsetTop - el.offsetHeight + H);
      if (head) head.style.transform = past ? `translateY(${-past}px)` : ""; // the header leaves with the stage
      // The walls.
      const go = [f.wall[0] * s, f.wall[1] * s].map((v) => (pushing ? v : 0));
      wallA.style.transform = tall ? `translate3d(0,${-go[0]}px,0)` : `translate3d(${-go[0]}px,0,0)`;
      wallB.style.transform = tall ? `translate3d(0,${go[1]}px,0)` : `translate3d(${go[1]}px,0,0)`;
      if (tall) copy.style.opacity = String(pushing ? Math.max(0, 1 - pushAt * 2) : 1);
      const state = pushAt >= 1 ? "code" : pushAt > 0.02 ? "moving" : "walls";
      if (state !== open) {
        open = state; stage.dataset.at = state;
        wallA.toggleAttribute("inert", state !== "walls"); wallB.toggleAttribute("inert", state !== "walls"); scene.toggleAttribute("inert", state !== "code");
        if (state === "moving") shards.current?.clear();
      }
      if (i !== shown) { shown = i; setStep(i); }

      // Crux.
      const a = act.current, since = (now - a.at) / 1000, breathe = calm ? 0 : Math.sin(now / 620);
      let x = cx, base = foot, size = s, hl: XY = [38, 142 + breathe * 2], hr: XY = [162, 142 - breathe * 2], feet: [XY, XY] = [[64, 182], [136, 182]];
      let lean = 0, low = breathe * 0.008, eyes: Pose["eyes"] = "open", mouth: Pose["mouth"] = "smile", look: XY | null = mouse, k = 230, c = 17, air = 0;
      if (!landed) {
        vUp += 4600 * dt; up -= vUp * dt; hl = [24, 60]; hr = [176, 60]; mouth = "open"; feet = [[74, 190], [126, 190]];
        if (up <= 0) { up = 0; landed = true; sp.squash.v = 5; act.current = { kind: "wave", at: now }; ripple.current(cx, foot); if (!pushing) gsap.fromTo(el.querySelectorAll(".cx-jolt"), { y: 0 }, { y: -7, duration: 0.09, yoyo: true, repeat: 1, stagger: 0.03, ease: "power2.out", clearProps: "transform" }); }
        air = up;
      } else if (!pushing) {
        const point = (to: XY) => { const sx = cx + 45 * s, sy = foot - 82 * s, d = Math.hypot(to[0] - sx, to[1] - sy) || 1; return [145 + ((to[0] - sx) / d) * 58, 106 + ((to[1] - sy) / d) * 58] as XY; };
        if (a.kind === "wave") { hl = [28 + Math.sin(since * 11) * 12, 58]; mouth = "open"; if (since > 1.7) act.current = { kind: "point", at: now }; }
        if (a.kind === "point" || a.kind === "no") {
          const r = tray.getBoundingClientRect(), to: XY = a.to ?? [r.left + r.width * 0.3, r.top + r.height / 2];
          const hand = point(to); if (tall) hl = [hand[0] - 90, hand[1]]; else hr = hand; if (since < 1.2 || !mouse) look = to; lean = tall ? -4 : 4;
          if (a.kind === "no") { lean = Math.sin(since * 16) * 9 * Math.max(0, 1 - since / 0.7); if (since > 0.8) act.current = { ...a, kind: "point" }; }
        }
        if (a.kind === "clap") {
          k = 900; c = 42; look = a.to!;
          if (since < 0.22) { hl = [18, 40]; hr = [182, 40]; } else { hl = [91, -4]; hr = [109, -4]; mouth = "open"; }
          if (since > 0.75) act.current = { kind: "point", at: now, to: undefined };
        }
        if (a.kind === "hold") { hl = [72, 4 + breathe * 3]; hr = [128, 4 + breathe * 3]; eyes = "happy"; mouth = "open"; low = calm ? 0 : Math.abs(Math.sin(since * 5)) * 0.05 * Math.max(0, 1 - since / 2.4); air = calm ? 0 : Math.abs(Math.sin(since * 6)) * 26 * Math.max(0, 1 - since / 1.6); }
      } else if (hopK <= 0) {
        k = 2600; c = 100; eyes = "squeeze"; lean = f.body * 0.4; low = f.squash;
        if (tall) { hl = [66, 94 - f.palm[0]]; hr = [134, 94 - f.palm[0]]; const d = Math.max(0, f.palm[1] - 62); feet = [[60, 182 + d], [140, 182 + d]]; }
        else { hl = [100 - f.palm[0], 92]; hr = [100 + f.palm[1], 92]; const wide = Math.min(1, pushAt * 8) * 14; feet = [[64 - wide, 182], [136 + wide, 182]]; }
        if (pushAt > 0.86) { eyes = "happy"; mouth = "open"; }
        look = null;
      } else {
        const [tx, ty] = spots[0];
        if (run <= 0) { // One jump, thrown up once.
          x = cx + (tx - cx) * hopK; base = foot + (ty - foot) * hopK - Math.sin(Math.PI * hopK) * H * 0.22; size = s + (small - s) * hopK; hl = [30, 70]; hr = [170, 70]; mouth = "open"; seen = -1;
        } else {
          size = small;
          if (seen < 0) { seen = i; hopFrom = spots[i]; hopAt = 0; }
          if (seen !== i) { hopFrom = spots[seen]; seen = i; hopAt = now; }
          const h = calm ? 1 : Math.min(1, (now - hopAt) / 300), [bx, by] = spots[i];
          x = hopFrom[0] + (bx - hopFrom[0]) * h; base = hopFrom[1] + (by - hopFrom[1]) * h - Math.sin(Math.PI * h) * small * 90;
          const tip: XY = [tall ? 6 : 204, 128]; hl = h < 1 ? [30, 80] : tall ? tip : [38, 142]; hr = h < 1 ? [170, 80] : tall ? [162, 142] : tip; look = [tall ? 0 : W, base]; if (i === STEPS.length - 1) { eyes = "happy"; hl = [32, 50]; hr = [168, 50]; }
        }
        k = 700; c = 40;
      }
      if (now < squeeze) eyes = "squeeze";
      const g: XY = look ? [Math.max(-1, Math.min(1, (look[0] - x) / 320)), Math.max(-1, Math.min(1, (look[1] - (base - 100 * size)) / 260))] : [0, 0];
      const hands: [XY, XY] = [[sp.hl[0].to(hl[0], k, c, dt), sp.hl[1].to(hl[1], k, c, dt)], [sp.hr[0].to(hr[0], k, c, dt), sp.hr[1].to(hr[1], k, c, dt)]];
      const pose: Pose = { x, y: base - air, s: size, lean: sp.lean.to(lean, 200, 16, dt), squash: Math.max(-0.2, Math.min(0.34, sp.squash.to(low, 420, 17, dt))), hands, feet, gaze: [sp.gx.to(g[0], 160, 20, dt), sp.gy.to(g[1], 160, 20, dt)], eyes, mouth, ground: hopK > 0 ? base : foot };
      draw(pose);

      // The last tile: up into Crux's hands, then balanced on its head while it pushes.
      const holding = (act.current.kind === "hold" && landed && wonRef.current) && hopK < 1;
      if (holding !== tileOn) { tileOn = holding; held.current!.style.opacity = holding ? "1" : "0"; if (holding && act.current.to) { sp.hx.x = act.current.to[0]; sp.hy.x = act.current.to[1]; sp.hx.v = 0; sp.hy.v = -900; } }
      if (holding) {
        const u = size / s, side = 58 * s * u, ty = pose.y - (pushing ? 170 * (1 - pose.squash) + 26 : 206) * size, tx = x + pose.lean * 1.8 * size, stiff = pushing ? 1500 : 120;
        held.current!.style.transform = `translate3d(${sp.hx.to(tx, stiff, pushing ? 70 : 15, dt) - side / 2}px,${sp.hy.to(ty, stiff, pushing ? 70 : 15, dt) - side / 2}px,0) scale(${side / 100}) rotate(${pose.lean * 0.6}deg)`;
      }
    };

    const length = () => H * (TALL);
    const st = gsap.to(clock, { y: () => length(), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${length()}`, scrub: calm ? true : 0.25, invalidateOnRefresh: true, onRefresh: measure } });
    goTo.current = (where) => {
      const top = el.offsetTop, y = where === "code" ? LEN.rest + LEN.push + LEN.hop + LEN.step * 0.4 : LEN.rest + LEN.push + LEN.hop + LEN.step * (where + 0.4);
      const secs = where === "code" ? (frames.length / 60) * 1.15 + 0.6 : 0.3;
      if (calm) window.scrollTo(0, top + y * H); else gsap.to(window, { scrollTo: { y: top + y * H, autoKill: true }, duration: secs, ease: "none" });
    };
    // Only spend frames while the stage is on screen.
    const io = new IntersectionObserver(([e]) => { gsap.ticker.remove(render); if (e.isIntersecting) gsap.ticker.add(render); else if (head) head.style.transform = "translateY(-200px)"; });
    io.observe(stage);
    let last = 0;
    const move = (e: PointerEvent) => {
      mouse = e.pointerType === "mouse" ? [e.clientX, e.clientY] : null;
      if (!mouse || calm || open !== "walls" || e.timeStamp - last < 40) return;
      last = e.timeStamp;
      walls.flat().forEach(({ p, c }) => { const near = Math.hypot(c[0] * W - e.clientX, c[1] * H - e.clientY) < W * 0.1; if (near !== (p.dataset.lit === "1")) { p.dataset.lit = near ? "1" : ""; p.style.opacity = near ? "0.72" : "1"; } });
    };
    addEventListener("pointermove", move, { passive: true });
    let dead = false;
    if (!calm) { const load = () => import("./shards").then((x) => x.makeShards(canvas.current!)).then((x) => { if (dead) x.stop(); else shards.current = x; }); if ("requestIdleCallback" in window) requestIdleCallback(load); else setTimeout(load, 600); }
    document.fonts.ready.then(() => { if (!dead) ScrollTrigger.refresh(); });
    return () => { dead = true; io.disconnect(); gsap.ticker.remove(render); st.scrollTrigger?.kill(); st.kill(); removeEventListener("pointermove", move); shards.current?.stop(); shards.current = null; };
  }, []);

  const deep = useMemo(() => <Facets seed={11} fills={DEEP_WALL} />, []), light = useMemo(() => <Facets seed={3} fills={LIGHT_WALL} />, []);
  const at = STEPS[step], end = step === STEPS.length - 1;
  return (
    <LazyMotion features={domAnimation} strict>
      <section ref={root} className="cx-hero" style={{ height: `${(TALL + 1) * 100}svh` }}>
        <div className="cx-stage" data-at="walls">
          <div className="cx-code">
            <div className="cx-code-in">
              <header><h2>Your taps are already code.</h2><p className="cx-say" aria-live="polite">{at.say}</p></header>
              <pre className="cx-pre" aria-label="The Majority Element program">{CODE.map((l, i) => <span key={i} className="cx-line" data-on={at.line === i + 1 || undefined}><i>{i + 1}</i><code>{paint(l)}</code></span>)}</pre>
              <div className="cx-pic">
                <div className="cx-cells">{NUMS.map((n, i) => <span key={i} data-on={at.at === i || undefined} data-past={at.at > i || undefined}>{n}</span>)}</div>
                <div className="cx-boxes">
                  <div><small>hold</small><m.b className={at.hold === null ? "t none" : "t"} key={String(at.hold)} initial={{ scale: 0.6, y: -14 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>{at.hold ?? ""}</m.b></div>
                  <div><small>count</small><span className="cx-stack" aria-label={String(at.count)}><AnimatePresence>{Array.from({ length: at.count }, (_, i) => <m.i key={i} initial={{ y: -26, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ x: 30, rotate: 24, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 22 }} />)}</AnimatePresence></span><b className="n">{at.count}</b></div>
                </div>
              </div>
              <div className="cx-do">
                {end ? <a className="btn next" href={START}>Start free<ArrowRight /></a> : <button type="button" className="btn next" onClick={() => goTo.current(step + 1)}>Next line<ArrowDown /></button>}
                <span>{end ? "No sign up needed." : "Tap, or scroll to run it."}</span>
              </div>
            </div>
          </div>

          <div className="cx-wall a"><div className="cx-face">{light}</div>
            <div className="cx-copy">
              <h1><span className="cx-jolt">Stop watching tutorials.</span> <span className="cx-jolt">Start getting good.</span></h1>
              <p className="cx-jolt">Solve it with your hands first, then in code. Crux is beside you the whole way.</p>
              <div className="cx-cta cx-jolt"><a className="btn" href={START}>Start free</a><a className="btn line" href={COLLEGES}>For colleges</a></div>
            </div>
          </div>
          <div className="cx-wall b"><div className="cx-face">{deep}</div>
            <div className="cx-play">
              <div className="cx-ask" aria-live="polite"><AnimatePresence mode="wait" initial={false}><m.div key={say.h} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.16 }}><h2>{say.h}</h2><p>{say.p}</p></m.div></AnimatePresence></div>
              <div className={won ? "cx-tray" : "cx-tray next"} role="group" aria-label="Seven numbers">
                {NUMS.map((n, i) => (
                  <span key={i} className="cx-slot">
                    <m.button ref={(e) => { tiles.current[i] = e; }} type="button" className="cx-tile" aria-label={`${n}, place ${i + 1} of 7`} aria-pressed={picked === i} disabled={gone[i] || won} data-gone={gone[i] || (won && i === gone.lastIndexOf(false)) || undefined}
                      animate={{ y: picked === i ? -14 : 0, rotate: picked === i ? -4 : 0 }} whileHover={{ y: picked === i ? -14 : -5 }} whileTap={{ scale: 0.9 }} transition={{ type: "spring", stiffness: 520, damping: 20 }} onClick={() => tap(i)}>{n}</m.button>
                  </span>
                ))}
              </div>
              <div className="cx-then">{won && <m.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}><button type="button" className="btn line next" onClick={() => goTo.current("code")}>See it as code<ArrowDown /></button><button type="button" className="cx-again" onClick={again}>Play again</button></m.div>}</div>
            </div>
          </div>
          <canvas ref={canvas} className="cx-shards" aria-hidden="true" />
          <CruxRig ref={rig} />
          <span ref={held} className="cx-held" aria-hidden="true">{winner}</span>
        </div>
      </section>
    </LazyMotion>
  );
}

/** Just enough colour to read the code: words Python knows, and values. */
function paint(line: string) {
  return line.split(/(\b(?:def|for|in|if|elif|else|return|None)\b|\b\d+\b)/).map((t, i) => (i % 2 ? <span key={i} className={/^(\d+|None)$/.test(t) ? "v" : "k"}>{t}</span> : t));
}
