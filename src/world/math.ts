/** Small maths with no browser in it, so `npm run check:world` can test it. */
export type P2 = [number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (u: number) => u * u * (3 - 2 * u);
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** CSS matrix3d that lays a w x h element onto four screen corners (top left, top right, bottom right, bottom left). */
export function onto(w: number, h: number, q: P2[]): number[] {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
}
export const apply = (m: number[], x: number, y: number): P2 => { const w = m[3] * x + m[7] * y + m[15]; return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w]; };

export interface Stop { a: number; b: number }
/** Where the camera is for a scroll position: scene `i`, how far through its hold `t`, and how far on the way to the next `u`. */
export function place(y: number, stops: Stop[]) {
  let i = 0;
  while (i < stops.length - 1 && y >= stops[i + 1].a) i++;
  const s = stops[i], n = stops[i + 1];
  return { i, t: clamp((y - s.a) / Math.max(1, s.b - s.a)), u: n ? clamp((y - s.b) / Math.max(1, n.a - s.b)) : 0 };
}

/** The hero puzzle and its program. */
export const NUMS = [7, 1, 6, 8, 4, 5], TARGET = 10;
export const pairs = (a: number, b: number) => a + b === TARGET;
export const CODE = ["def two_sum(nums, target):", "    seen = set()", "    for x in nums:", "        need = target - x", "        if need in seen:", "            return need, x", "        seen.add(x)"];
export interface Line { line: number; at: number; seen: number[]; say: string }
export function run(nums = NUMS, target = TARGET): Line[] {
  const seen: number[] = [], out: Line[] = [{ line: 2, at: -1, seen: [], say: "Start with nothing seen." }];
  for (let at = 0; at < nums.length; at++) {
    const x = nums[at], need = target - x;
    if (seen.includes(need)) { out.push({ line: 5, at, seen: [...seen], say: `${x} needs ${need}. It has seen ${need}.` }, { line: 6, at, seen: [...seen], say: `${need} and ${x}. The same two you tapped.` }); break; }
    out.push({ line: 5, at, seen: [...seen], say: `${x} needs ${need}. Not seen yet.` }); seen.push(x); out.push({ line: 7, at, seen: [...seen], say: `So it remembers ${x}.` });
  }
  return out;
}
/** Current through a red LED on 5 V, in mA. */
export const current = (ohm: number) => Math.round(((5 - 2) / ohm) * 10000) / 10;
