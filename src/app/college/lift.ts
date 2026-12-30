/** Where a card of the laptop screen lies, and where it floats once it has risen. Room units, in Blender's axes. */
import A from "@/world/anchors.json";

export const W = 1280, H = 832, BAR = 32; // the screen as it is drawn: a 32px menu bar over a 1280 x 800 page
export type Rect = [number, number, number, number]; // x, y, width, height on the page under the bar
export interface Rise { out: number; dx: number; dz: number; s: number }

const [TL, TR, , BL] = A.screen, d = (a: number[], b: number[]) => a.map((v, i) => b[i] - v), X = d(TL, TR), Y = d(TL, BL);
const n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], len = Math.hypot(...n), OUT = n.map((v) => (v / len) * (n[1] > 0 ? -1 : 1)); // towards the reader
const at = (x: number, y: number, r?: Rise) => TL.map((v, i) => v + (X[i] * x) / W + (Y[i] * (y + BAR)) / H + OUT[i] * (r?.out ?? 0.01) + (r ? [r.dx, 0, r.dz][i] : 0));

export function corners([x, y, w, h]: Rect, r?: Rise): number[][] {
  const s = r?.s ?? 1, cx = x + w / 2, cy = y + h / 2, a = (w / 2) * s, b = (h / 2) * s;
  return [at(cx - a, cy - b, r), at(cx + a, cy - b, r), at(cx + a, cy + b, r), at(cx - a, cy + b, r)];
}

/** On an upright screen a card is placed by how it should look: its width as a share of the laptop screen, then where its middle goes (0 to 1). */
export type Place = [wide: number, x: number, y: number];
export const put = ([x, y, w, h]: Rect, [wide, px, py]: Place): Rise => ({ out: 0.35, s: (wide * W) / w, dx: ((px * W - x - w / 2) * X[0]) / W, dz: ((py * (H - BAR) - y - h / 2) * Y[2]) / H });
