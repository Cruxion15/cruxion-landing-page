import assert from "node:assert";
import { NUMS, cancels, finished, push, trace } from "../src/app/new/logic.ts";
const t = trace(NUMS); assert.equal(t.at(-1)!.hold, 3); assert.equal(t.length, 16);
for (let n = 0; n < 500; n++) { // any order of pairs leaves the majority
  let a = [...NUMS];
  while (!finished(a)) { const i = Math.floor(Math.random() * a.length), j = Math.floor(Math.random() * a.length); if (cancels(a[i], a[j])) a = a.filter((_, k) => k !== i && k !== j); }
  assert.equal(a[0], 3);
}
for (const tr of [[420, 380], [900, 900], [200, 260]] as [number, number][]) { const f = push(tr); assert.deepEqual(f.at(-1)!.wall, tr); assert(f.length < 200); console.log(tr, (f.length / 60).toFixed(2) + " s"); }
console.log("ok");
