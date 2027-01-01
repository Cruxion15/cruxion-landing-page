/** Crux in the room: walks between marks, jumps when the way is not flat, looks at the pointer, and reacts. */
import * as T from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clamp, mix } from "./math";

const HIGH = 1.75, STRIDE = 1.15; // height in room units, distance covered by one walk cycle
export class Performer {
  root = new T.Group(); private body = new T.Group(); private mix: T.AnimationMixer; private act: Record<string, T.AnimationAction> = {}; private now = ""; private shade: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
  private target = new T.Vector3(); private face = 0; private pose = "idle"; private v = new T.Vector3(); private leap: { from: T.Vector3; to: T.Vector3; t: number; d: number; h: number } | null = null;
  private mood: { act: string; until: number } | null = null; private clock = 0; private squash = 0; private vs = 0; private turn = 0; private eye = new T.Vector2(); private aim: { p: T.Vector3; until: number } | null = null; private placed = false; private spin = 0;

  constructor(g: GLTF, private calm: boolean) {
    const m = g.scene; m.scale.setScalar(HIGH / 1.96); this.body.add(m); this.root.add(this.body); this.mix = new T.AnimationMixer(m);
    for (const a of g.animations) this.act[a.name] = this.mix.clipAction(a);
    m.traverse((o) => {
      const q = o as T.SkinnedMesh; if (!q.isMesh) return; q.frustumCulled = false; const was = q.material as T.MeshStandardMaterial;
      if (was.name === "Crux Gem") { // the app's Crux: blue at the top, gold at the bottom, one tone per facet, and one even, gently rounded face
        const e = q.geometry.index ? q.geometry.toNonIndexed() : q.geometry, p = e.attributes.position, n = p.count, c = new Float32Array(n * 3), box = new T.Box3().setFromBufferAttribute(p as T.BufferAttribute), up = new T.Color("#8FA9FF"), mid = new T.Color("#EADAF0"), low = new T.Color("#FFB856"), k = new T.Color(), N = new Float32Array(n * 3), V3 = [0, 1, 2].map(() => new T.Vector3()), f = new T.Vector3(), s = new T.Vector3();
        for (let i = 0; i < n; i += 3) {
          V3.forEach((v, j) => v.fromBufferAttribute(p, i + j)); f.subVectors(V3[1], V3[0]).cross(s.subVectors(V3[2], V3[0])).normalize(); const front = f.z > 0.55;
          V3.forEach((v, j) => { if (front) s.set((v.x - 0.03) * 0.75, (v.y - 1.13) * 0.5, 1).normalize(); else s.copy(f); s.toArray(N, (i + j) * 3); });
        }
        for (let i = 0; i < n; i += 3) for (let j = 0; j < 3; j++) { const u = clamp((p.getY(i + j) - box.min.y) / (box.max.y - box.min.y)); k.copy(low).lerp(mid, clamp(u * 2)).lerp(up, clamp(u * 2 - 1)); k.toArray(c, (i + j) * 3); }
        e.setAttribute("color", new T.BufferAttribute(c, 3)); e.setAttribute("normal", new T.BufferAttribute(N, 3)); q.geometry = e; q.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, emissive: "#FFFFFF", emissiveIntensity: 0.3, toneMapped: false });
        (q.material as T.Material).onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= vColor;"); };
      } else if (was.name === "Crux Seam") q.material = new T.MeshBasicMaterial({ color: "#FFFFFF" });
      else was.toneMapped = false;
    });
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, r = x.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, "rgba(10,12,34,.75)"); r.addColorStop(1, "rgba(10,12,34,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
    this.shade = new T.Mesh(new T.PlaneGeometry(1.7, 1.05), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); this.shade.rotation.x = -Math.PI / 2; this.root.add(this.shade); this.play("idle", 0);
  }
  private play(n: string, fade = 0.28) { if (this.now === n || !this.act[n]) return; const a = this.act[n], b = this.act[this.now]; a.reset().setEffectiveWeight(1).fadeIn(fade).play(); b?.fadeOut(fade); this.now = n; }
  goto(p: T.Vector3, face: number, act: string) {
    this.face = face; this.pose = act; if (!this.placed) { this.placed = true; this.root.position.copy(p); this.target.copy(p); if (!this.calm) this.mood = { act: "wave", until: 2.1 }; return; }
    if (this.target.distanceToSquared(p) < 1e-4) return; this.target.copy(p); const at = this.root.position;
    if (this.calm) { at.copy(p); return; }
    if (Math.abs(p.y - at.y) > 0.3 || Math.abs(p.x - at.x) > 5 || this.leap) { // up, down, or over the electronics
      const d = at.distanceTo(p); this.leap = { from: at.clone(), to: p.clone(), t: 0, d: clamp(0.45 + d * 0.055, 0.5, 1.15), h: Math.max(p.y, at.y) + 1.3 }; this.vs += 3; }
  }
  react(k: "yes" | "no") { this.mood = { act: k === "yes" ? "cheer" : "look_sad", until: this.clock + (k === "yes" ? 1.7 : 1.3) }; if (k === "yes") this.vs -= 5; }
  look(p: T.Vector3) { this.aim = { p: p.clone(), until: this.clock + 1.2 }; }
  gaze(m: T.Vector2) { this.eye.lerp(m, 0.08); }
  /** Just above the head, for speech. */
  crown = () => this.root.position.clone().add(new T.Vector3(0.1, HIGH + 0.12, 0));
  update(dt: number) {
    this.clock += dt; const at = this.root.position; let yaw = this.face, air = 0;
    if (this.leap) {
      const l = this.leap; l.t += dt / l.d; const u = clamp(l.t); at.lerpVectors(l.from, l.to, u * u * (3 - 2 * u)); /* up first, then across, so he clears the laptop lid */ const base = mix(l.from.y, l.to.y, u), top = l.h - Math.max(l.from.y, l.to.y); at.y = base + 4 * (top + Math.abs(l.to.y - l.from.y) * 0.25) * u * (1 - u); air = 1; yaw = clamp((l.to.x - l.from.x) * 0.3, -0.9, 0.9); this.play("look_happy", 0.12);
      if (u >= 1) { this.leap = null; at.copy(l.to); this.vs += 5; this.v.set(0, 0, 0); }
    } else {
      const go = this.target.clone().sub(at), far = go.length(); if (Math.abs(go.x) > 1.3) { go.z = Math.max(2.15, this.target.z) - at.z; if (Math.abs(go.z) > 0.7) go.x *= 0.12; } // long walks go round the front of the desk, not through the laptop
      const want = go.normalize().multiplyScalar(Math.min(7.5, Math.sqrt(2 * 9 * far))); this.v.lerp(want, 1 - Math.exp(-dt * 7)); at.addScaledVector(this.v, dt); if (far < 0.03) { at.copy(this.target); this.v.set(0, 0, 0); }
      const speed = this.v.length(); if (speed > 0.35) { this.play("walk", 0.15); this.act.walk.timeScale = (speed / STRIDE) * this.act.walk.getClip().duration; yaw = Math.atan2(this.v.x, this.v.z) * 0.85; }
      else if (this.mood && this.mood.until > this.clock) this.play(this.mood.act, 0.14);
      else { this.mood = null; this.play(this.pose); yaw += this.eye.x * 0.3; if (this.aim && this.aim.until > this.clock) yaw = mix(yaw, Math.atan2(this.aim.p.x - at.x, this.aim.p.z - at.z), 0.6); }
      if (this.now === "look_sad" && this.mood) this.spin = Math.sin((this.mood.until - this.clock) * 15) * 0.22 * clamp(this.mood.until - this.clock); else this.spin = 0;
    }
    this.turn = mix(this.turn, yaw, 1 - Math.exp(-dt * 9)); this.body.rotation.y = this.turn + this.spin; this.body.rotation.x = air ? 0 : this.eye.y * 0.07;
    // Weight: knees give on take-off and landing.
    this.vs += (-260 * this.squash - 17 * this.vs) * dt; this.squash = clamp(this.squash + this.vs * dt, -0.22, 0.26); if (this.calm) this.squash = 0; this.body.scale.set(1 + this.squash * 0.5, 1 - this.squash, 1 + this.squash * 0.5);
    this.shade.position.y = 0.014 - (air ? at.y - Math.min(this.leap?.from.y ?? 0, this.leap?.to.y ?? 0) : 0); this.shade.material.opacity = air ? 0.15 : 0.75;
    this.mix.update(this.calm ? 0.001 : dt);
  }
}
