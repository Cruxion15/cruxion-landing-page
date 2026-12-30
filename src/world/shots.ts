import type { XYZ } from "./engine";
/** Each shot names what must be seen, not where the camera stands; the engine works out the distance for any screen.
 *  to: what we look at. w, h: how much of the room around it must fit. az, el: angle in degrees. side: where the picture sits, the words take the rest. tall: changes for upright screens. */
export interface Shot { id: string; to: XYZ; w: number; h: number; az: number; el: number; side: "l" | "r" | "c"; oy?: number; tall?: { to?: XYZ; w?: number; h?: number; pan?: number; el?: number; oy?: number }; crux: XYZ; face: number; act: string }
export const SHOTS: Shot[] = [
  { id: "hero", to: [1.75, -1.6, 1.25], w: 7.4, h: 4.7, az: -3, el: 10, side: "r", oy: 0.105, tall: { to: [1.35, -2, 0.7], w: 6.1, h: 3.6, oy: 0.21 }, crux: [-1.0, -2.5, 0], face: 16, act: "look_guide" },
  { id: "run", to: [3.35, 1.7, 1.35], w: 5.5, h: 3.1, az: 2, el: 10, side: "r", oy: 0.07, tall: { to: [2.7, 1.7, 1.0], w: 3.8, h: 3 }, crux: [5.2, 0.1, 0], face: -28, act: "look_confident" },
  { id: "slip", to: [6.75, -0.8, 0.45], w: 5.4, h: 4.4, az: 4, el: 50, side: "r", tall: { to: [5.9, -0.5, 0.4], w: 3.6, h: 4.2, pan: 1.6 }, crux: [5.3, 1.25, 0], face: 14, act: "think" },
  { id: "bench", to: [12.6, -0.1, 0.65], w: 6.4, h: 3.8, az: -5, el: 33, side: "r", tall: { to: [12.7, -0.1, 0.7], w: 5.1, h: 3.8 }, crux: [14.75, 0.5, 0], face: -34, act: "look_curious" },
  { id: "shelf", to: [9.2, 2.1, 6.45], w: 7.2, h: 3.1, az: 0, el: 1, side: "l", tall: { to: [7.6, 2.1, 6.4], w: 3.6, h: 3.1, pan: 3.4 }, crux: [11.55, 2.55, 5.38], face: -10, act: "look_happy" },
  { id: "week", to: [2.6, 3.1, 6.75], w: 5.9, h: 4.7, az: -4, el: 0, side: "r", tall: { to: [1.8, 3.1, 6.5], w: 3.9, h: 4.9, pan: 1.6 }, crux: [2.2, 2.95, 7.16], face: -8, act: "idle" },
  { id: "proof", to: [-6.6, 3.1, 7.55], w: 5, h: 3.8, az: 5, el: -2, side: "l", crux: [-5.7, 2.98, 8.1], face: 8, act: "look_happy" },
  { id: "class", to: [-13.6, 3, 2.6], w: 6.7, h: 5.9, az: 7, el: 3, side: "l", tall: { to: [-13.4, 3, 3.4], w: 5.6, h: 5.4 }, crux: [-12.0, 2.65, 1.15], face: 8, act: "look_guide" },
  { id: "end", to: [-1.4, 0, 3.6], w: 27, h: 9.6, az: 0, el: 8, side: "c", tall: { to: [1.7, 0, 3.4], w: 10.5, h: 9 }, crux: [-1.0, -1.7, 0], face: 0, act: "cheer" },
];
