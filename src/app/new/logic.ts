/** Everything on the stage that can be checked without a browser: the real run of the code, and the push. */
export const NUMS = [5, 5, 3, 3, 3, 1, 3];
export const CODE = [
  "def majority(nums):",
  "    hold, count = None, 0",
  "    for x in nums:",
  "        if count == 0:",
  "            hold, count = x, 1",
  "        elif x == hold:",
  "            count += 1",
  "        else:",
  "            count -= 1",
  "    return hold",
];
export interface Step { line: number; at: number; hold: number | null; count: number; say: string }

/** Two stops per number: meet it, then do what the code says. */
export function trace(nums: number[]): Step[] {
  let hold: number | null = null, count = 0;
  const out: Step[] = [{ line: 2, at: -1, hold, count, say: "Start with empty hands." }];
  nums.forEach((x, at) => {
    out.push({ line: 3, at, hold, count, say: `Next number: ${x}.` });
    if (count === 0) { hold = x; count = 1; out.push({ line: 5, at, hold, count, say: `Nothing held, so hold the ${x}.` }); }
    else if (x === hold) { count++; out.push({ line: 7, at, hold, count, say: `Another ${x}. Count goes up.` }); }
    else { count--; out.push({ line: 9, at, hold, count, say: count ? `${x} is different. One pair crossed out.` : `${x} is different. That pair is gone, hands empty.` }); }
  });
  out.push({ line: 10, at: nums.length, hold, count, say: `${hold} is what you found by hand. One pass, any length.` });
  return out;
}

/** The two numbers may go only if they differ. The round ends when one kind is left. */
export const cancels = (a: number, b: number) => a !== b;
export const finished = (left: number[]) => left.length > 0 && left.every((x) => x === left[0]);

export interface PushFrame { wall: [number, number]; palm: [number, number]; body: number; squash: number }
/**
 * Crux shoving two heavy walls apart, one frame per 1/60 s. Distances are in Crux units (its own box is 200 wide).
 * Feet grip, palms carry the walls as far as the arms reach, then the walls roll on alone.
 */
export function push(travel: [number, number]): PushFrame[] {
  const dt = 1 / 240, WIND = 0.34, ARM = 74, out: PushFrame[] = [];
  const w = [{ p: 0, v: 0, m: 1, t0: WIND }, { p: 0, v: 0, m: 1.25, t0: WIND + 0.07 }];
  let body = 0, vb = 0, sq = 0, vs = 0;
  for (let n = 0; n < 5 / dt; n++) {
    const t = n * dt;
    let shove = 0;
    w.forEach((a, i) => {
      if (t < a.t0) return;
      const held = a.p < ARM, force = held ? 900 * Math.min(1, (t - a.t0) / 0.35) : 0;
      // Stuck, then moving: it takes more to start a wall than to keep it going. Alone, it rolls down a slight slope.
      const rub = held ? (a.v < 1 ? 240 : 150) : -420;
      a.v = Math.max(0, a.v + ((force - rub) / a.m) * dt); a.p += a.v * dt;
      shove += (i ? -1 : 1) * force;
    });
    vb += (shove * 0.12 - 130 * body - 14 * vb) * dt; body += vb * dt;
    const low = t < WIND ? 0.2 : w[1].p < ARM ? 0.07 : 0;
    vs += (320 * (low - sq) - 20 * vs) * dt; sq += vs * dt;
    if (n % 4 === 0) {
      const palm = (i: number) => {
        const home = 48, plant = 62, k = Math.min(1, t / 0.24);
        if (w[i].p < ARM) return home + (plant - home) * k + w[i].p;
        return Math.max(home, plant + ARM - (w[i].p - ARM) * 0.5);
      };
      out.push({ wall: [Math.min(w[0].p, travel[0]), Math.min(w[1].p, travel[1])], palm: [palm(0), palm(1)], body, squash: sq });
    }
    if (w[0].p >= travel[0] && w[1].p >= travel[1] && palmHome(w[1].p, ARM)) break;
  }
  out.push({ wall: travel, palm: [48, 48], body: 0, squash: 0 });
  return out;
}
const palmHome = (p: number, arm: number) => (p - arm) * 0.5 >= 62 + arm - 48;
