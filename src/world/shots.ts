import type { XYZ } from "./engine";
/** Each shot names what must be seen, not where the camera stands; the engine works out the distance for any screen.
 *  to: what we look at. w, h: how much of the room around it must fit. az, el: angle in degrees. side: where the picture sits, the words take the rest. under: the highest the laptop's top edge may sit, as a share of the height; it moves down when the words need more room. tall: changes for upright screens; cut is how far down, in percent, the plain area for words reaches. */
export interface Shot { id: string; to: XYZ; w: number; h: number; az: number; el: number; side: "l" | "r" | "c"; oy?: number; under?: [wide: number, tall: number]; tall?: { to?: XYZ; w?: number; h?: number; pan?: number; el?: number; oy?: number; cut?: number; crux?: XYZ }; dive?: { to: XYZ; w: number; h: number; fw: number; fh: number; el: number; oy: number }; crux: XYZ; face: number; act: string }
export const SHOTS: Shot[] = [
  { id: "hero", to: [1.75, -1.6, 1.25], w: 7.4, h: 4.7, az: -3, el: 10, side: "r", oy: 0.105, tall: { to: [1.35, -2, 0.7], w: 6.1, h: 3.6, oy: 0.235, cut: 52 }, crux: [-1.0, -2.5, 0], face: 16, act: "look_guide" },
  { id: "run", to: [3.35, 1.7, 1.35], w: 5.5, h: 3.1, az: 2, el: 10, side: "r", oy: 0.07, tall: { to: [2.7, 1.7, 1.0], w: 3.8, h: 3, oy: 0.225, cut: 49 }, dive: { to: [2.7, 2.16, 1.45], w: 3.57, h: 2.32, fw: 0.96, fh: 0.87, el: 11, oy: 0.035 }, crux: [5.25, 1.0, 0], face: -28, act: "look_confident" },
  { id: "slip", to: [7.0, -0.8, 0.45], w: 5.4, h: 4.4, az: 4, el: 50, side: "r", tall: { to: [6.85, -0.6, 0.4], w: 4.7, h: 4.2, oy: 0.21, cut: 45 }, crux: [5.5, 1.08, 0], face: 14, act: "think" },
  { id: "bench", to: [12.45, -0.5, 0.35], w: 6.0, h: 3.9, az: -18, el: 40, side: "r", tall: { to: [12.45, -0.6, 0.3], w: 5.1, h: 3.7 }, crux: [14.5, 0.2, 0], face: -42, act: "look_curious" },
  { id: "shelf", to: [9.2, 2.1, 6.45], w: 7.2, h: 3.1, az: 0, el: 1, side: "l", tall: { to: [7.6, 2.1, 6.4], w: 3.6, h: 3.1, pan: 3.4 }, crux: [11.55, 2.55, 5.38], face: -10, act: "look_happy" },
  { id: "week", to: [2.6, 3.1, 6.75], w: 5.9, h: 4.7, az: -4, el: 0, side: "r", tall: { to: [1.8, 3.1, 6.5], w: 3.9, h: 4.9, pan: 1.6, cut: 30 }, crux: [2.2, 2.95, 7.16], face: -8, act: "idle" },
  { id: "class", to: [-13.6, 3, 2.6], w: 6.7, h: 5.9, az: 7, el: 3, side: "l", tall: { to: [-13.4, 3, 3.4], w: 5.6, h: 4.6, oy: 0.2, cut: 60 }, crux: [-12.0, 2.65, 1.15], face: 8, act: "look_guide" },
  { id: "end", to: [3.35, 0.8, 1.42], w: 5.5, h: 3.5, az: -7, el: 11, side: "l", oy: 0.04, tall: { to: [3.3, 0.8, 1.2], w: 5.1, h: 3.4 }, crux: [5.3, 1.0, 0], face: -12, act: "cheer" },
];

/** The colleges page: the same laptop all the way down, close enough to read, seen from a new side at every stop. Beside it there is no room for Crux, who looks over the lid instead. */
const right: XYZ = [3.3, 2.75, 1.85], left: XYZ = [2.1, 2.75, 1.85], T = { to: [2.7, 0.7, 1.15] as XYZ, w: 3.95, h: 2.6, el: 15, crux: [3.85, -2.7, 0] as XYZ }, by: XYZ = [3.0, -2.9, 0];
export const COLLEGE: Shot[] = [
  { id: "ready", to: [2.7, 1.2, 1.2], w: 7.6, h: 3.2, az: 0, el: 11, side: "c", under: [0.48, 0.5], tall: { ...T, cut: 45, crux: [3.6, -2.2, 0] }, dive: { to: [2.7, 2.16, 1.45], w: 4.6, h: 2.32, fw: 0.96, fh: 0.78, el: 11, oy: 0.035 }, crux: [5.25, 1.0, 0], face: -22, act: "look_happy" },
  { id: "practise", to: [2.7, 1.2, 1.4], w: 4.15, h: 3.2, oy: 0.08, az: 10, el: 11, side: "l", under: [0, 0.42], tall: { ...T, cut: 38 }, crux: left, face: 24, act: "look_guide" },
  { id: "test", to: [2.7, 1.2, 1.4], w: 4.15, h: 3.2, oy: 0.08, az: -10, el: 11, side: "r", under: [0, 0.42], tall: { ...T, cut: 38, crux: by }, crux: right, face: -26, act: "look_curious" },
  { id: "lock", to: [2.7, 1.2, 1.4], w: 4.15, h: 3.2, oy: 0.08, az: 13, el: 13, side: "l", under: [0, 0.42], tall: { ...T, cut: 38 }, crux: left, face: 24, act: "think" },
  { id: "report", to: [2.7, 1.2, 1.55], w: 5.6, h: 2.5, az: 3, el: 11, side: "c", under: [0.4, 0.43], tall: { ...T, cut: 38, crux: [3.4, -2.9, 0] }, crux: [0.2, 0.4, 0], face: 20, act: "look_happy" },
  { id: "people", to: [2.7, 1.2, 1.4], w: 4.15, h: 3.2, oy: 0.08, az: -12, el: 12, side: "r", under: [0, 0.42], tall: { ...T, cut: 38, crux: by }, crux: right, face: -26, act: "look_happy" },
];
