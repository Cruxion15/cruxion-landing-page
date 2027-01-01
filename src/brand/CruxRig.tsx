/**
 * Crux as a puppet: the same drawing as the app's Crux, but every joint can be moved each frame.
 * Units are the drawing's own 200 x 200 box, with the feet standing at (100, 188).
 */
import { forwardRef } from "react";

export type XY = [number, number];
export interface Pose { x: number; y: number; s: number; lean: number; squash: number; hands: [XY, XY]; feet: [XY, XY]; gaze: XY; eyes: "open" | "happy" | "squeeze"; mouth: "smile" | "open"; ground: number }

const V: Record<string, XY> = { top: [100, 16], ul: [49, 58], ur: [151, 58], ll: [51, 126], lr: [149, 126], bot: [100, 168], c: [100, 94] };
const P = (...ps: XY[]) => ps.map((p) => p.join(",")).join(" ");
const HEX = P(V.top, V.ur, V.lr, V.bot, V.ll, V.ul);
const FACES: [string, string, string, number, number, number, number][] = [
  [P(V.top, V.ul, V.c), "#bccaff", "#f7c98c", 0.2, 0.2, 0.8, 1], [P(V.top, V.ur, V.c), "#eef3ff", "#fbd7a2", 0.3, 0, 0.4, 1],
  [P(V.ur, V.lr, V.c), "#fce2bc", "#e6d8e2", 1, 0, 0, 1], [P(V.lr, V.bot, V.c), "#d9c6cf", "#f4c686", 1, 0, 0.3, 1],
  [P(V.bot, V.ll, V.c), "#f1cc98", "#aeaede", 0.6, 1, 0, 0], [P(V.ll, V.ul, V.c), "#b9c3f3", "#f0d6c6", 0, 0.4, 1, 0.6],
];
const NAVY = "#262b48", RIM = "#9aa6e6", INK = "#14102a";
const limb = <><path stroke={RIM} strokeOpacity={0.35} /><path stroke={NAVY} /><path stroke="#fff" strokeOpacity={0.12} /></>;

export const CruxRig = forwardRef<SVGSVGElement>(function CruxRig(_, ref) {
  return (
    <svg ref={ref} className="cx-rig" aria-hidden="true">
      <defs>
        {FACES.map(([, a, b, x1, y1, x2, y2], i) => <linearGradient key={i} id={`cxf${i}`} x1={x1} y1={y1} x2={x2} y2={y2}><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}
        <radialGradient id="cxb"><stop stopColor="#ff8a73" /><stop offset="1" stopColor="#ff8f78" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse data-shadow="" fill="#0B0F2A" fillOpacity={0.22} />
      {[0, 1, 2, 3].map((i) => <g key={i} data-limb="" fill="none" strokeLinecap="round">{limb}</g>)}
      {[0, 1, 2, 3].map((i) => <ellipse key={i} data-end="" fill={NAVY} stroke={RIM} strokeOpacity={0.35} />)}
      <g data-body="">
        <polygon points={HEX} fill="#fff" fillOpacity={0.35} stroke="#fff" strokeOpacity={0.35} strokeWidth={6} strokeLinejoin="round" />
        {FACES.map(([pts], i) => <polygon key={i} points={pts} fill={`url(#cxf${i})`} />)}
        {[V.top, V.ur, V.lr, V.bot, V.ll, V.ul].map((v, i) => <line key={i} x1={V.c[0]} y1={V.c[1]} x2={v[0]} y2={v[1]} stroke="#fff" strokeOpacity={0.75} strokeWidth={1.3} />)}
        <polygon points={HEX} fill="none" stroke="#fff" strokeOpacity={0.9} strokeWidth={2} strokeLinejoin="round" />
        <polygon points="100,30 120,44 100,58 81,44" fill="#fff" fillOpacity={0.4} />
        <g data-face="">
          <ellipse cx={69} cy={104} rx={10} ry={6.5} fill="url(#cxb)" /><ellipse cx={131} cy={106} rx={10} ry={6.5} fill="url(#cxb)" />
          <g data-eyes="open">{[[80, 91], [120, 92]].map(([x, y]) => <g key={x} className="cx-blink"><ellipse cx={x} cy={y} rx={7.4} ry={8} fill={INK} /><circle cx={x + 2.2} cy={y - 2.6} r={2.5} fill="#fff" /><circle cx={x - 2.4} cy={y + 2.8} r={1} fill="#fff" fillOpacity={0.7} /></g>)}</g>
          <g data-eyes="happy" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round"><path d="M73.5 93 Q80 85 86.500 93" /><path d="M113.500 94 Q120 86 126.500 94" /></g>
          <g data-eyes="squeeze" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><path d="M74 85 L85 91 L74 97" /><path d="M126 86 L115 92 L126 98" /></g>
          <path data-mouth="smile" d="M93 104 Q100 110 107 104" fill="none" stroke="#1b0f25" strokeWidth={2.8} strokeLinecap="round" />
          <g data-mouth="open"><path d="M90 101 Q100 100 110 101 Q109 113 100 114 Q91 113 90 101Z" fill="#1b0f25" /><path d="M94 110 Q100 106 106 110 Q104 114 100 114 Q96 114 94 110Z" fill="#ff8e8a" /></g>
        </g>
      </g>
    </svg>
  );
});

/** Returns draw(pose). Only attributes change, nothing is laid out again. */
export function bindRig(svg: SVGSVGElement) {
  const q = <T extends Element>(s: string) => svg.querySelector<T & Element>(s)!, all = (s: string) => Array.from(svg.querySelectorAll<SVGElement>(s));
  const body = q("[data-body]"), face = q("[data-face]"), shadow = q("[data-shadow]"), ends = all("[data-end]");
  const limbs = all("[data-limb]").map((g) => Array.from(g.querySelectorAll("path"))), eyes = all("[data-eyes]"), mouths = all("[data-mouth]");
  let mood = "";
  const n = (v: number) => v.toFixed(1);
  const line = (i: number, d: string, w: number) => limbs[i].forEach((p, k) => { p.setAttribute("d", d); p.setAttribute("stroke-width", n(w * [1.27, 1, 0.3][k])); });
  return (p: Pose) => {
    const { s } = p, wide = 1 + p.squash * 0.5, tall = 1 - p.squash;
    const on = (ux: number, uy: number): XY => [p.x + ((ux - 100) * wide + p.lean * (188 - uy) * 0.01) * s, p.y + (uy - 188) * tall * s];
    const free = ([ux, uy]: XY): XY => [p.x + (ux - 100) * s, p.y + (uy - 188) * s];
    const o = on(0, 0), dx = on(1, 0), dy = on(0, 1);
    body.setAttribute("transform", `matrix(${[dx[0] - o[0], dx[1] - o[1], dy[0] - o[0], dy[1] - o[1], o[0], o[1]].map((v) => v.toFixed(4)).join(" ")})`);
    face.setAttribute("transform", `translate(${n(p.gaze[0] * 6)} ${n(p.gaze[1] * 5)})`);
    const lift = Math.max(0, p.ground - p.y) / (200 * s), sh = Math.max(0, 1 - lift * 0.7);
    shadow.setAttribute("cx", n(p.x)); shadow.setAttribute("cy", n(p.ground)); shadow.setAttribute("rx", n(48 * s * sh)); shadow.setAttribute("ry", n(6 * s * sh));
    [-1, 1].forEach((way, i) => {
      const hip = on(100 + way * 18, 156), toe = free(p.feet[i]);
      line(i, `M${n(hip[0])} ${n(hip[1])} Q${n((hip[0] + toe[0]) / 2 + way * 8 * s)} ${n((hip[1] + toe[1]) / 2)} ${n(toe[0])} ${n(toe[1])}`, 14 * s);
      const from = on(100 + way * 45, 106), to = free(p.hands[i]), far = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
      const slack = Math.max(0, 62 * s - far) * 0.9 + 5 * s;
      line(i + 2, `M${n(from[0])} ${n(from[1])} Q${n((from[0] + to[0]) / 2 + way * slack * 0.5)} ${n((from[1] + to[1]) / 2 + slack * 0.7)} ${n(to[0])} ${n(to[1])}`, 13 * s * Math.max(0.6, Math.min(1, Math.sqrt((80 * s) / far))));
      const set = (e: Element, [x, y]: XY, rx: number, ry: number) => { e.setAttribute("cx", n(x)); e.setAttribute("cy", n(y)); e.setAttribute("rx", n(rx * s)); e.setAttribute("ry", n(ry * s)); e.setAttribute("stroke-width", n(2.4 * s)); };
      set(ends[i], [toe[0] + way * 4 * s, toe[1]], 13, 7.5); set(ends[i + 2], to, 8.5, 8.5);
    });
    if (mood !== p.eyes + p.mouth) {
      mood = p.eyes + p.mouth;
      eyes.forEach((e) => { e.style.display = e.dataset.eyes === p.eyes ? "" : "none"; });
      mouths.forEach((e) => { e.style.display = e.dataset.mouth === p.mouth ? "" : "none"; });
    }
  };
}
