/** Small maths with no browser in it, so `npm run check:world` can test it. */
export type P2 = [number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (u: number) => u * u * (3 - 2 * u);
/** Goes a little past the end and settles, like something popping out. */
export const pop = (u: number) => 1 + 2.5 * (u - 1) ** 3 + 1.5 * (u - 1) ** 2;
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
/** The answer the app teaches for Two Sum, and one step for every line that runs. */
export const CODE = ["def two_sum(nums, target):", "    seen = {}", "    for i, x in enumerate(nums):", "        if target - x in seen:", "            return [seen[target - x], i]", "        seen[x] = i", "    return []"];
export interface Line { line: number; i: number | null; seen: [number, number][]; ok: boolean | null; pair: number[]; say: string }
export function run(nums = NUMS, target = TARGET): Line[] {
  const seen: [number, number][] = [], out: Line[] = [], add = (line: number, i: number | null, say: string, ok: boolean | null = null, pair: number[] = []) => out.push({ line, i, seen: [...seen], ok, pair, say });
  add(2, null, "seen is empty. It will remember each number and its place.");
  for (let i = 0; i < nums.length; i++) {
    const x = nums[i], hit = seen.find(([n]) => n === target - x);
    add(3, i, `Next round. i is ${i}. x is ${x}.`);
    if (hit) { add(4, i, `Is ${target} - ${x} in seen? Yes, so we go in.`, true); add(5, i, `The answer is [${hit[1]}, ${i}]. Those are the places of ${hit[0]} and ${x}. Done.`, null, [hit[1], i]); break; }
    add(4, i, `Is ${target} - ${x} in seen? No, so we skip it.`, false); seen.push([x, i]); add(6, i, `seen now remembers that ${x} is at place ${i}.`);
  }
  return out;
}
/** Current through a red LED on 5 V, in mA. */
export const current = (ohm: number) => Math.round(((5 - 2) / ohm) * 10000) / 10;
