/** The room. One canvas, one camera, one Crux; the page tells it where the reader is and it does the rest. */
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { gsap } from "gsap";
import A from "./anchors.json";
import { Performer } from "./performer";
import { SHOTS, type Shot } from "./shots";
import { NUMS, clamp, ease, mix, onto, place, type P2, type Stop, pop } from "./math";

export type XYZ = [number, number, number];
/** Blender's axes to three's. */
export const V = ([x, y, z]: number[] | XYZ) => new T.Vector3(x, z, -y);
const GOLD = "#F5BE76", rad = Math.PI / 180;

interface Pin { el: HTMLElement; at: T.Vector3[]; w: number; h: number; scenes: number[]; book?: number; lid?: boolean; up?: T.Vector3[]; high: number; on: boolean }
interface Tag { el: HTMLElement; at: () => T.Vector3; scenes: number[]; on: boolean }

/* Every surface: baked light, printed detail or wood grain, and what a shiny thing would see from the middle of the desk.
   fin: x is roughness, y is 0 for plain, .5 for wood, 1 for metal. */
const ROOM_V = `attribute vec4 tint; attribute float book; attribute vec2 art, fin; uniform float pull[12]; centroid varying vec2 vU,vA; varying vec2 vF; varying vec4 vC; varying vec3 vP,vN;
void main(){ vU=uv; vA=art; vF=fin; vC=tint; vec3 p=position; if(book>=0.){ int b=int(book+.5); p.z+=pull[b]*.55; p.y+=pull[b]*.05; } vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }`;
const ROOM_F = `uniform sampler2D a,sheet,wood,see; uniform float far,shut; uniform vec3 high,low,lampP[2],lampC[2],emit,dye; centroid varying vec2 vU,vA; varying vec2 vF; varying vec4 vC; varying vec3 vP,vN;
vec3 look(vec3 d,float r){ vec2 q=vec2(.5+atan(d.x,-d.z)*.1591549,.5+asin(clamp(d.y,-1.,1.))*.3183099); vec3 e=textureLod(see,q,r*6.).rgb; return e*e*8.; }
void main(){
#ifdef LOOSE
 vec3 irr=vec3(1.15,1.12,1.08)*(.55+.6*max(0.,dot(normalize(vN),normalize(vec3(-.45,.8,.5)))));
#else
 if(far>.5){ // outside the window: lit here, not from a picture, so it is sharp at any size
  float up=smoothstep(-4.,42.,vP.y), s=max(0.,dot(normalize(vN),normalize(vec3(-.45,.55,.7)))); vec3 b=vC.rgb*vC.rgb, sky=mix(vec3(.66,.77,.98),vec3(.33,.48,.92),up), c;
  if(vP.z<-90.) c=sky;
  else if(vC.a>.35) c=vec3(.6,.74,1.);
  else if(vC.a>.2) c=vec3(1.,.97,.88);
  else { c=b*(vec3(.42,.48,.66)+vec3(.62,.55,.44)*s); c=mix(c,sky,.6*smoothstep(18.,85.,-vP.z)); }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  return; }
 vec3 l=texture2D(a,vU).rgb;
 vec3 irr=l*l*4.*1.24;
#endif
 vec3 base=vC.rgb*vC.rgb*pow(texture2D(sheet,vA).rgb,vec3(2.2))*dye; float r=vF.x, metal=step(.75,vF.y);
 if(vF.y>.25&&vF.y<.75){ float k=floor((vP.z+20.)/1.52); vec2 q=abs(vN.x)>.6?vec2(k*.37,k*.21):vec2(vP.x*.17+k*.37,(vP.z-vP.y)*.38+k*.21); vec3 g=pow(textureGrad(wood,q,dFdx(vP.xx)*.17,dFdy(vP.xx)*.17).rgb,vec3(2.2))*(abs(vN.x)>.6?.6:1.); base=g*(.45+.55*base/vec3(.474,.236,.1))*1.12; r+=.22-g.g*.7; }
 vec3 N=normalize(vN), E=normalize(cameraPosition-vP); if(dot(N,E)<0.) N=-N; float nv=max(dot(N,E),0.);
 for(int i=0;i<2;i++){ vec3 d=lampP[i]-vP; float q=dot(d,d); irr+=lampC[i]*max(0.,dot(N,normalize(d))*.75+.25)/(.12+q); }
 if(vF.x>.97) irr*=1.5; // paper
 float lum=dot(irr,vec3(.3,.59,.11)); if(shut>0.&&abs(vP.x-2.7)<1.8&&abs(vP.z+.65)<1.31&&vP.y>.125&&vP.y<.2) irr*=1.-.5*shut;
 vec3 F0=mix(vec3(.04),base,metal), F=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.);
 vec3 c=base*irr*mix(1.,.38,metal)+look(reflect(-E,N),r)*F*mix(1.-r*.75,1.,metal)*smoothstep(-.12,.5,lum)+vC.rgb*vC.rgb*vC.a*1.5+emit*(.35+.65*base);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 gl_FragColor.rgb=mix(vec3(dot(gl_FragColor.rgb,vec3(.3,.59,.11))),gl_FragColor.rgb,1.24); gl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.),vec3(1.2))*1.12;
 #include <colorspace_fragment>
 gl_FragColor.rgb=mix(gl_FragColor.rgb,high,smoothstep(8.6,13.4,vP.y)); gl_FragColor.rgb=mix(gl_FragColor.rgb,low,smoothstep(-1.2,-1.9,vP.y));
}`;
const AJAR = 0.8; // how far the lid is closed while the reader is still thinking, in radians

export class Room {
  scene = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, 0.5, 220); gl: T.WebGLRenderer; crux!: Performer;
  tiles: T.Group[] = []; calm: boolean; lit = false; burnt = false; still = false;
  private uni = { a: { value: new T.Texture() }, b: { value: new T.Texture() } };
  private mats: Record<string, T.ShaderMaterial> = {}; private pull = { value: new Float32Array(12) }; private want = new Float32Array(12);
  private pins: Pin[] = []; private tags: Tag[] = []; private stops: Stop[] = []; private W = 1; private H = 1; private y = 0; private shown = -1;
  private cable!: T.Mesh; private wire!: T.Mesh; private bulbs!: T.InstancedMesh; private halo!: T.Points; private bead!: T.Sprite; private paths: T.CatmullRomCurve3[] = [];
  private ring!: T.Mesh; private ledGlow!: T.Sprite; private smoke: { s: T.Sprite; v: T.Vector3; age: number }[] = [];
  private hemi = new T.HemisphereLight("#9DB2FF", "#6B4A33", 1); private key = new T.DirectionalLight("#FFC67E", 1); private flow = 0; private glow!: T.Texture;
  private mouse = new T.Vector2(); private sway = new T.Vector2(); private dead = false; private ratio = 1; private slow = 0; private least = innerWidth < 900 ? 1 : 1.25; private frames = 0; private asleep = false; private tile = { up: 0 };

  constructor(public canvas: HTMLCanvasElement, calm: boolean, private shots: Shot[] = SHOTS) {
    this.calm = calm;
    this.gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.gl.toneMapping = T.AgXToneMapping; this.gl.toneMappingExposure = 1.12;
    this.scene.add(this.hemi, this.key); this.ratio = Math.min(devicePixelRatio, innerWidth < 900 ? 1.75 : 2);
  }

  async load() {
    const g = new GLTFLoader(); g.setMeshoptDecoder(MeshoptDecoder);
    const [room, crux] = await Promise.all([g.loadAsync("/room/room.glb"), g.loadAsync("/room/crux.glb"), this.light(), this.prints()]);
    if (this.dead) return;
    this.glow = dot(); this.build(room.scene); this.edges(); this.wires(); this.puzzle(); this.bench();
    this.crux = new Performer(crux, this.calm); this.scene.add(this.crux.root);
    this.tint(); this.resize(); this.gl.compile(this.scene, this.cam);
    addEventListener("resize", this.resize); addEventListener("pointermove", this.move, { passive: true }); gsap.ticker.add(this.tick);
  }

  private sheet!: T.Texture; private wood!: T.Texture; private see = { value: new T.Texture() };
  private lampP = { value: [new T.Vector3(), new T.Vector3()] }; private lampC = { value: [new T.Vector3(), new T.Vector3()] }; private shut = { value: AJAR }; private lid = new T.Group();
  private async prints() {
    const s = innerWidth * Math.min(2, devicePixelRatio) < 1100 ? "-s" : "", l = new T.TextureLoader(); [this.sheet, this.wood] = await Promise.all([l.loadAsync(`/room/art${s}.webp`), l.loadAsync("/room/wood.webp")]);
    this.sheet.flipY = false; this.sheet.anisotropy = 8; this.wood.wrapS = this.wood.wrapT = T.RepeatWrapping; this.wood.anisotropy = 8;
  }
  private light() {
    const s = innerWidth * Math.min(2, devicePixelRatio) < 1100 ? "-s" : "", l = new T.TextureLoader();
    return Promise.all(["big", "props", "gear", "lid", "env"].map((k) => l.loadAsync(`/room/${k}-day${k === "env" ? "" : s}.webp`).then((t) => {
      if (k === "env") { t.wrapS = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; this.tex[k] = t; return; }
      t.flipY = false; t.generateMipmaps = k === "big"; t.minFilter = !t.generateMipmaps ? T.LinearFilter : T.LinearMipmapLinearFilter; t.anisotropy = 4; this.tex[k] = t;
    })));
  }
  private tex: Record<string, T.Texture> = {};

  private build(src: T.Object3D) {
    const books = A.books.map((b) => ({ x0: b[0][0] - 0.02, x1: b[1][0] + 0.018 }));
    src.traverse((o) => {
      const m = o as T.Mesh; if (!m.isMesh) return;
      const k = m.name, move = k in A.spots, n = m.geometry.attributes.position.count, col = m.geometry.attributes.color, E = m.geometry.attributes, nor = new Float32Array(n * 3), nm = new T.Matrix3(); m.updateWorldMatrix(true, false); nm.getNormalMatrix(m.matrixWorld);
      const tint = new Float32Array(n * 4), book = new Float32Array(n).fill(-1), p = new T.Vector3();
      for (let i = 0; i < n; i++) {
        for (let c = 0; c < 4; c++) tint[i * 4 + c] = c < 3 ? col.getComponent(i, c) : col.getComponent(i, 3);
        if (k !== "props") continue;
        p.fromBufferAttribute(m.geometry.attributes.position, i).applyMatrix4(m.matrixWorld);
        if (p.y > 5.3 && p.y < 7.6 && p.z < -2 && p.z > -3.3) book[i] = books.findIndex((b) => p.x >= b.x0 && p.x <= b.x1);
      }
      // positions are packed small; unpack them so the shader can move a book in room units
      const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.fromBufferAttribute(m.geometry.attributes.position, i).applyMatrix4(m.matrixWorld).toArray(pos, i * 3);
      for (let i = 0; i < n; i++) p.fromBufferAttribute(E.normal, i).applyMatrix3(nm).normalize().toArray(nor, i * 3);
      const pair = (q?: T.BufferAttribute | T.InterleavedBufferAttribute) => { const o = new Float32Array(n * 2); if (q) for (let i = 0; i < n; i++) { o[i * 2] = q.getX(i); o[i * 2 + 1] = q.getY(i); } return new T.BufferAttribute(o, 2); };
      const g = new T.BufferGeometry(); g.setIndex(m.geometry.index); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("art", pair(E.uv)); g.setAttribute("fin", pair(E.uv1)); g.setAttribute("uv", pair(E.uv2)); g.setAttribute("tint", new T.BufferAttribute(tint, 4)); g.setAttribute("book", new T.BufferAttribute(book, 1));
      const t = this.tex[k]; this.see.value = this.tex.env;
      const mat = new T.ShaderMaterial({ vertexShader: ROOM_V, fragmentShader: ROOM_F, defines: move ? { LOOSE: 1 } : {}, side: T.DoubleSide, uniforms: { a: { value: t }, sheet: { value: this.sheet }, wood: { value: this.wood }, see: this.see, far: { value: k === "far" ? 1 : 0 }, shut: this.shut, pull: this.pull, high: this.high, low: this.low, lampP: this.lampP, lampC: this.lampC, emit: { value: new T.Vector3() }, dye: { value: new T.Vector3(1, 1, 1) } } });
      const q = new T.Mesh(g, mat); q.frustumCulled = false; if (move) { this.loose[k] = q; q.position.copy(V(A.spots[k as "r1"])); } else this.mats[k] = mat;
      if (k === "lid") { const h = V(A.hinge); g.translate(-h.x, -h.y, -h.z); this.lid.position.copy(h); this.lid.add(q); this.scene.add(this.lid); } else this.scene.add(q);
    });
  }
  private loose: Record<string, T.Mesh<T.BufferGeometry, T.ShaderMaterial>> = {};
  private high = { value: new T.Vector3() }; private low = { value: new T.Vector3() };
  private edges() {
    for (const [c, y] of [[this.high, 43.9], [this.low, -31.44]] as const) { const q = new T.Mesh(new T.PlaneGeometry(160, 60), new T.ShaderMaterial({ uniforms: { c }, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 c; void main(){gl_FragColor=vec4(c,1.);}" })); q.position.set(-2, y, c === this.low ? 4.9 : -3.45); this.scene.add(q); }
  }

  private wires() {
    const curve = (p: number[][]) => new T.CatmullRomCurve3(p.map(V), false, "centripetal"), make = (c: T.CatmullRomCurve3, r: number, n: number) => {
      const m = new T.ShaderMaterial({ uniforms: { head: { value: 0 }, base: { value: new T.Color("#262B48") } }, vertexShader: `varying float u; varying vec3 n; void main(){u=uv.x;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform float head; uniform vec3 base; varying float u; varying vec3 n; void main(){ float on=step(u,head)*step(.0001,head); float s=.62+.38*normalize(n).y; vec3 c=mix(base,vec3(.95,.55,.19),on*.9)*s*s*1.25; gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
      const q = new T.Mesh(new T.TubeGeometry(c, n, r, 10), m); this.scene.add(q); return q;
    };
    const a = curve(A.cable), b = curve(A.wire); this.paths = [a, b]; this.cable = make(a, 0.045, 140); this.wire = make(b, 0.024, 220);
    const N = 46, g = new T.IcosahedronGeometry(0.08, 3), m = new T.MeshBasicMaterial({ color: "#ffffff" }); this.bulbs = new T.InstancedMesh(g, m, N); const d = new T.Object3D(), pts = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { b.getPointAt(0.29 + (i / (N - 1)) * 0.7, d.position); d.position.y -= 0.12; d.position.z += 0.04; d.scale.set(1, 1.35, 1); d.updateMatrix(); this.bulbs.setMatrixAt(i, d.matrix); d.position.toArray(pts, i * 3); this.bulbs.setColorAt(i, new T.Color("#5A668F")); }
    const hg = new T.BufferGeometry(); hg.setAttribute("position", new T.BufferAttribute(pts, 3)); hg.setDrawRange(0, 0);
    this.halo = new T.Points(hg, new T.PointsMaterial({ map: this.glow, color: "#FFB65C", size: 1.5, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending })); this.halo.frustumCulled = this.bulbs.frustumCulled = false; this.scene.add(this.bulbs, this.halo);
    this.bead = this.sprite("#FF9A3C", 0.75); this.bead.visible = false;
  }
  private sprite(c: string, s: number) { const q = new T.Sprite(new T.SpriteMaterial({ map: this.glow, color: c, transparent: true, toneMapped: false, depthWrite: false, blending: T.AdditiveBlending })); q.scale.setScalar(s); this.scene.add(q); return q; }

  /** The lid: heavy, damped, with a small settle at the end. */
  private lidTo(v: number, d = 0.75) { gsap.to(this.shut, { value: v, duration: this.calm ? 0.01 : d, ease: v < this.shut.value ? "back.out(1.15)" : "power2.inOut", overwrite: true }); }
  private hinge = V(A.hinge); private open(p: T.Vector3) { return p.clone().sub(this.hinge).applyAxisAngle(new T.Vector3(1, 0, 0), this.shut.value).add(this.hinge); }
  private puzzle() {
    const g = new RoundedBoxGeometry(0.64, 0.8, 0.3, 3, 0.06);
    NUMS.forEach((n, i) => {
      const t = new T.Group(), face = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshBasicMaterial({ map: digit(n), transparent: true, toneMapped: false })), body = new T.Mesh(g, new T.MeshStandardMaterial({ color: "#F4F6FF", roughness: 0.6, toneMapped: false }));
      body.position.y = 0.4; face.position.set(0, 0.41, 0.156); t.add(body, face); t.position.copy(V(this.home(i))); this.scene.add(t); this.tiles.push(t);
      const s = new T.Mesh(new T.PlaneGeometry(1.05, 0.7), new T.MeshBasicMaterial({ map: this.glow, color: "#000", transparent: true, opacity: 0.42, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.copy(t.position).add(new T.Vector3(0, 0.012, 0.02)); this.scene.add(s); t.userData = { shadow: s, body };
    });
    const w = 4.72, h = 0.86, r = 0.2, sh = new T.Shape(), hole = new T.Path(); rounded(sh, w, h, r); rounded(hole, w - 0.1, h - 0.1, r - 0.05); sh.holes.push(hole);
    this.ring = new T.Mesh(new T.ShapeGeometry(sh, 6), new T.MeshBasicMaterial({ color: GOLD, transparent: true, toneMapped: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.copy(V([1.86, -3.02, 0.015])); this.scene.add(this.ring);
  }
  /** The front face of tile i, for the real button that lies on it. */
  face(i: number): XYZ[] { const [x, y] = this.home(i); return [[x - 0.37, y - 0.15, 0.86], [x + 0.37, y - 0.15, 0.86], [x + 0.37, y - 0.15, -0.06], [x - 0.37, y - 0.15, -0.06]]; }
  private home(i: number): XYZ { return [0 + i * 0.745, -3.0, 0]; }
  ringOn(v: boolean) { gsap.to(this.tile, { up: v ? 1 : 0, duration: 0.3 }); }
  pick(i: number, on: boolean) { const t = this.tiles[i]; gsap.to(t.position, { y: on ? 0.42 : 0, duration: 0.45, ease: on ? "back.out(2.4)" : "bounce.out", overwrite: true }); this.colour(i, on ? GOLD : "#F4F6FF"); if (on) this.crux.look(t.position); }
  private colour(i: number, c: string) { const k = new T.Color(c); gsap.to((this.tiles[i].userData.body as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material.color, { r: k.r, g: k.g, b: k.b, duration: 0.2 }); }
  /** Wrong pair: both fall flat on their backs like dominoes, bounce, and are stood up again. */
  topple(pair: number[], done: () => void) {
    this.crux.react("no");
    pair.forEach((i, k) => { const t = this.tiles[i]; gsap.killTweensOf(t.position); t.position.y = 0; const s = { a: 0.06, v: 0.4 + k * 0.5 }; let run = true;
      const fall = (_: number, ms: number) => { const dt = Math.min(0.03, ms / 1000); s.v += 21 * Math.sin(s.a) * dt; s.a += s.v * dt; if (s.a > 1.5) { s.a = 1.5; s.v *= -0.32; if (Math.abs(s.v) < 0.5) run = false; } t.rotation.x = -s.a; if (!run) { gsap.ticker.remove(fall); this.colour(i, "#F4F6FF"); gsap.to(t.rotation, { x: 0, duration: 0.5, delay: 0.35, ease: "back.out(1.6)", onComplete: k ? done : undefined }); } };
      if (this.calm) { this.colour(i, "#F4F6FF"); if (k) done(); } else gsap.ticker.add(fall); });
  }
  /** Right pair: they jump, meet, and hop onto the laptop where the program will find them. */
  solve(pair: number[], done: () => void) {
    const mid: XYZ = [1.86, -2.2, 0]; this.crux.react("yes"); this.ringOn(false); this.lidTo(0);
    pair.forEach((i, k) => { const t = this.tiles[i], way = k ? 1 : -1, tl = gsap.timeline({ onComplete: k ? done : undefined }), d = this.calm ? 0.01 : 1, to = V([2.7 + way * 0.37, -0.42, 0.29]); // flat on the trackpad, so the screen stays clear
      tl.to(t.position, { x: mid[0] + way * 0.36, z: 2.2, duration: 0.5 * d, ease: "power2.inOut" }, 0).to(t.position, { y: 1.5, duration: 0.25 * d, ease: "power2.out", yoyo: true, repeat: 1 }, 0)
        .to(t.rotation, { y: way * Math.PI * 2, duration: 0.5 * d, ease: "power1.inOut" }, 0).to(t.position, { x: to.x, z: to.z, duration: 0.5 * d, ease: "power1.inOut" }, 0.62 * d).to(t.position, { y: 1.7, duration: 0.25 * d, ease: "power2.out" }, 0.62 * d).to(t.position, { y: to.y, duration: 0.25 * d, ease: "power2.in" }, 0.87 * d).to(t.rotation, { x: -Math.PI / 2, duration: 0.5 * d, ease: "power1.in" }, 0.62 * d); });
    this.flowTo(0.02); let k = 0;
    this.tiles.forEach((t, i) => { if (pair.includes(i)) return; const to = V([-2.75 + (k % 2) * 0.08, -1.95, 0.15 + k * 0.3]), at = 0.5 + k * 0.09, d = this.calm ? 0.01 : 1; k++; this.colour(i, "#F4F6FF"); gsap.killTweensOf(t.position);
      gsap.timeline({ delay: at * d }).to(t.position, { x: to.x, z: to.z + 0.4, duration: 0.6 * d, ease: "power2.inOut" }, 0).to(t.position, { y: 1.9, duration: 0.3 * d, ease: "power2.out" }, 0).to(t.position, { y: to.y, duration: 0.3 * d, ease: "power2.in" }, 0.3 * d).to(t.rotation, { x: -Math.PI / 2, y: 0, z: (k - 2) * 0.09, duration: 0.6 * d, ease: "power1.inOut" }, 0); });
  }
  /** Just the laptop: puzzle put away, lid open. */
  clear() { this.lidTo(0); this.ringOn(false); this.tiles.forEach((t) => { t.visible = false; (t.userData.shadow as T.Mesh).visible = false; }); }
  unsolve() { this.lidTo(AJAR); this.tiles.forEach((t, i) => { gsap.killTweensOf([t.position, t.rotation]); const h = V(this.home(i)); gsap.to(t.position, { x: h.x, y: h.y, z: h.z, duration: 0.5 }); gsap.to(t.rotation, { x: 0, y: 0, z: 0, duration: 0.5 }); this.colour(i, "#F4F6FF"); }); this.ringOn(true); }

  private jumpers: { id: string; root: T.Group; line: T.Mesh; a: T.Vector3; b: T.Vector3; home: T.Vector3; plug: T.Object3D[]; c: T.CubicBezierCurve3 }[] = []; private beads!: T.InstancedMesh; private run = 0; private seat = { lift: 0, detour: 0, drop: 0 };
  private bench() {
    // jumper wires as the lesson draws them: a metal pin, a black grip, a coloured collar and a lifted loop between
    const grip = new RoundedBoxGeometry(0.065, 0.167, 0.065, 2, 0.008), pin = new T.CylinderGeometry(0.009, 0.009, 0.05, 6), collar = new RoundedBoxGeometry(0.069, 0.045, 0.069, 2, 0.008), black = new T.MeshStandardMaterial({ color: "#1F2330", roughness: 0.45 }), steel = new T.MeshStandardMaterial({ color: "#D8DEEA", roughness: 0.25, metalness: 1 });
    for (const w of A.wires) {
      const root = new T.Group(), skin = new T.MeshStandardMaterial({ color: w.c === "#2b2f3d" ? "#23273A" : w.c, roughness: 0.38 }), a = V(w.a), b = V(w.b), plug = [a, b].map((p) => { const g = new T.Group(), q = new T.Mesh(grip, black), k = new T.Mesh(collar, skin), m = new T.Mesh(pin, steel); m.position.y = 0.02; q.position.y = 0.122; k.position.y = 0.183; g.add(m, q, k); g.position.copy(p); root.add(g); return g; });
      const line = new T.Mesh(new T.BufferGeometry(), skin), j = { id: w.id, root, line, a, b, home: b.clone(), plug, c: new T.CubicBezierCurve3() }; root.add(line); this.scene.add(root); this.jumpers.push(j); this.lead(j);
    }
    this.beads = new T.InstancedMesh(new T.SphereGeometry(0.03, 10, 8), new T.MeshBasicMaterial({ color: "#FFD27A", toneMapped: false }), 14); this.beads.frustumCulled = false; this.beads.visible = false; this.scene.add(this.beads);
    this.ledGlow = this.sprite("#FF4A3A", 1.5); this.ledGlow.position.copy(V(A.spots.led1)).add(new T.Vector3(0, 0.22, 0)); this.ledGlow.material.opacity = 0; this.lampP.value[1].copy(this.ledGlow.position);
    for (let i = 0; i < 9; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: this.glow, color: "#8890B0", transparent: true, opacity: 0, depthWrite: false })); this.scene.add(s); this.smoke.push({ s, v: new T.Vector3(), age: 9 }); }
  }
  private lead(j: Room["jumpers"][number]) { const up = 0.19, far = j.a.distanceTo(j.b), h = 0.27 + far * 0.2, bow = j.id === "p5" ? -0.62 : j.id === "pg" ? -0.36 : -0.06 * far, a = j.a.clone().setY(j.a.y + up), b = j.b.clone().setY(j.b.y + up); j.c.v0.copy(a); j.c.v1.copy(a).setY(a.y + h).setX(a.x + bow); j.c.v2.copy(b).setY(b.y + h).setX(b.x + bow); j.c.v3.copy(b); j.line.geometry.dispose(); j.line.geometry = new T.TubeGeometry(j.c, 34, 0.026, 8); j.plug[1].position.copy(j.b); }
  /** Glow of the LED: 0 dark, 1 as bright as it should be. */
  private shine(v: number) { this.loose.led1.material.uniforms.emit.value.set(2.6 * v, 0.2 * v, 0.12 * v); this.ledGlow.material.opacity = Math.min(1, v * 0.6); this.lampC.value[1].set(0.2 * v, 0.022 * v, 0.014 * v); this.ledV = v; }
  private ledV = 0; private bright(v: number, d: number, delay = 0) { const o = { v: this.ledV }; return gsap.to(o, { v, duration: d, delay, onUpdate: () => this.shine(o.v), onStart: () => { o.v = this.ledV; } }); }
  /** Take the resistor out and run the orange wire straight to the LED, or put it back. */
  private bypass(on: boolean, d = 0.5) {
    const j = this.jumpers.find((q) => q.id === "w1")!, to = on ? V(A.a12) : j.home, from = j.b.clone(), o = { t: 0 }; gsap.to(this.seat, { lift: on ? 1 : 0, duration: this.calm ? 0.01 : d, ease: "power2.inOut" });
    if (from.distanceTo(to) > 0.01) gsap.to(o, { t: 1, duration: this.calm ? 0.01 : d, ease: "power2.inOut", onUpdate: () => { j.b.lerpVectors(from, to, o.t); j.b.y += Math.sin(Math.PI * o.t) * 0.45; this.lead(j); } });
  }
  private wait?: gsap.core.Tween;
  power(ohm: number | null) {
    this.wait?.kill(); if (this.burnt) return; const later = this.seat.lift > 0 === !!ohm && !this.calm ? 0.55 : 0; this.bypass(!ohm);
    this.wait = gsap.delayedCall(later, () => {
      if (ohm) { this.lit = true; this.bright(1, 0.14); this.crux.react("yes"); this.flowTo(1); return; }
      this.burnt = true; this.lit = false; this.shine(4); this.crux.react("no"); this.bright(0, 0.22, 0.14).then(() => this.loose.led1.material.uniforms.dye.value.set(0.09, 0.07, 0.08));
      this.smoke.forEach((p, i) => { p.age = -0.12 - i * 0.11; p.v.set((Math.random() - 0.5) * 0.25, 0.7 + Math.random() * 0.4, (Math.random() - 0.5) * 0.2); });
    });
  }
  refit() { this.wait?.kill(); this.burnt = this.lit = false; this.shine(0); this.loose.led1.material.uniforms.dye.value.set(1, 1, 1); this.bypass(false); if (!this.calm) gsap.fromTo(this.seat, { drop: 1.3 }, { drop: 0, duration: 0.55, ease: "bounce.out" }); this.flowTo(0); }
  private flowTarget = 0; flowTo(v: number) { this.flowTarget = v; }
  book(i: number) { this.want.fill(0); if (i >= 0) this.want[i] = 1; }

  pin(el: HTMLElement, at: number[][], w: number, h: number, scenes: number[], book?: number, lid?: boolean, up?: number[][]) { const p: Pin = { el, at: at.map(V), w, h, scenes, book, lid, up: up?.map(V), high: 0, on: false }; this.pins.push(p); this.shown = -1; return () => { this.pins = this.pins.filter((q) => q !== p); }; }
  tag(el: HTMLElement, at: () => T.Vector3, scenes: number[]) { const t: Tag = { el, at, scenes, on: false }; this.tags.push(t); return () => { this.tags = this.tags.filter((q) => q !== t); }; }

  private tint() { this.hemi.color.set("#EAF0FF"); this.hemi.groundColor.set("#E6DDDA"); this.hemi.intensity = 2; this.key.color.set("#FFF1DC"); this.key.intensity = 1.5; const rgb = (x: string, v: T.Vector3) => v.set(...([0, 1, 2].map((i) => parseInt(x.slice(1 + i * 2, 3 + i * 2), 16) / 255) as XYZ)); rgb("#A9BBF2", this.high.value); rgb("#6E7FC4", this.low.value); }

  resize = () => {
    this.W = this.canvas.clientWidth || innerWidth; this.H = this.canvas.clientHeight || innerHeight; this.gl.setPixelRatio(this.ratio); this.gl.setSize(this.W, this.H, false); this.cam.aspect = this.W / this.H;
    const vh = innerHeight; this.words = Array.from(document.querySelectorAll<HTMLElement>("[data-scene] .stick")).map((s) => { const x = s.querySelector(".tx")!; return (x.getBoundingClientRect().bottom - s.getBoundingClientRect().top) / this.H; }); this.stops = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]")).map((s) => { const a = s.getBoundingClientRect().top + scrollY; return { a, b: Math.max(a + 1, a + s.offsetHeight - vh) }; }); this.shown = -1;
  };
  private move = (e: PointerEvent) => { if (e.pointerType === "mouse") this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };

  private words: number[] = [];
  /** How far down an upright screen the plain area reaches, in percent. */
  private plain(s: Shot) { return Math.max(s.tall?.cut ?? 44, (this.words[this.shots.indexOf(s)] ?? 0) * 100 + (s.under ? 0 : 1)); }
  private pose(s: Shot, t: number) {
    const tall = this.W < this.H, k = tall ? s.tall : undefined, to = V((k?.to ?? s.to) as XYZ), w = k?.w ?? s.w, h = k?.h ?? s.h, el = (k?.el ?? s.el) * rad, az = s.az * rad, fov = tall ? 32 : 28;
    if (k?.pan) to.x += k.pan * ease(t);
    const less = tall && !s.under ? Math.max(0, this.plain(s) - (k?.cut ?? 44)) / 100 : 0; // words that need more room push the picture down and make it smaller
    let oy = tall ? (k?.oy ?? 0.17) + less * 0.75 : s.side === "c" ? (s.oy ?? 0.13) : (s.oy ?? 0.03);
    const under = s.under ? Math.max(s.under[+tall], (this.words[this.shots.indexOf(s)] ?? 0) + (tall ? 0.16 : 0.04)) : 0; // the laptop's top edge stays below the words, however short the screen
    const fw = tall ? 0.96 : s.side === "c" ? 0.96 : 0.56, fh = s.under && !tall && s.side === "c" ? 0.56 * (1 - under) / (1 - s.under[0]) : tall ? 0.56 - less * 0.5 : s.side === "c" ? 0.66 : 0.82, tan = Math.tan((fov / 2) * rad);
    const d = Math.max(h / (2 * tan * fh), w / (2 * tan * (this.W / this.H) * fw)) * (this.calm ? 1 : 1 - 0.035 * t);
    const dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    if (s.under && (tall || s.side === "c")) oy = under - 0.5 + (tall ? 0.42 * this.W / this.H : 0.482 * fh);
    return { pos: to.clone().addScaledVector(dir, d), to, fov, ox: tall || s.side === "c" ? 0 : s.side === "r" ? 0.205 : -0.205, oy };
  }

  /** How far the camera has gone into the laptop screen, 0 to 1. */
  dive = 0;
  private spot(s: Shot, t: number) {
    const a = this.pose(s, t); if (!s.dive || this.W < this.H) return { ...a, dive: 0 };
    const k = this.calm ? (t > 0.4 ? 1 : 0) : ease(clamp((t - 0.22) / 0.4)), d = s.dive, to = V(d.to as XYZ), tan = Math.tan(14 * rad), far = Math.max(d.h / (2 * tan * d.fh), d.w / (2 * tan * (this.W / this.H) * d.fw)), e = d.el * rad;
    return { pos: a.pos.lerp(to.clone().add(new T.Vector3(0, Math.sin(e) * far, Math.cos(e) * far)), k), to: a.to.lerp(to, k), fov: 28, ox: mix(a.ox, 0, k), oy: mix(a.oy, d.oy, k), dive: k };
  }
  /** Where the picture may start, as a share of the width: nearer the words than this, pinned things fade. */
  free = 0.45;
  private veils = [0, 0]; private look = new T.Vector3(); private cut = 0;
  private tick = (time: number, ms: number) => {
    const dt = Math.min(0.05, ms / 1000), gone = scrollY > (this.stops.at(-1)?.b ?? 0) + innerHeight * 1.05; if (gone || document.hidden) return;
    this.y = this.calm || Math.abs(scrollY - this.y) > innerHeight * 6 ? scrollY : mix(this.y, scrollY, 1 - Math.exp(-dt * 9)); if (Math.abs(this.y - scrollY) < 0.3) this.y = scrollY;
    const at = place(this.y, this.stops), i = at.i, s = this.shots[i], n = this.shots[i + 1], u = this.calm ? (at.u > 0.5 ? 1 : 0) : ease(at.u);
    const a = this.spot(s, at.t), b = n && u > 0 ? this.spot(n, 0) : a, c = this.cam; this.dive = mix(a.dive, b.dive, u);
    c.position.lerpVectors(a.pos, b.pos, u); this.look.lerpVectors(a.to, b.to, u); c.fov = mix(a.fov, b.fov, u);
    const back = Math.sin(Math.PI * u) * Math.min(3.2, a.pos.distanceTo(b.pos) * 0.22); c.position.z += back; c.position.y += back * 0.2; // pull back while travelling, so the room is seen between stops
    this.sway.lerp(this.mouse, 1 - Math.exp(-dt * 3)); if (!this.calm) { const f = c.position.distanceTo(this.look) * 0.018 * (1 - this.dive); c.position.x += this.sway.x * f; c.position.y -= this.sway.y * f * 0.6; }
    c.lookAt(this.look); c.setViewOffset(this.W, this.H, -mix(a.ox, b.ox, u) * this.W, -mix(a.oy, b.oy, u) * this.H, this.W, this.H); c.updateMatrixWorld();

    // The page colour closes in on the side where the next words will land, before they arrive.
    const root = this.canvas.parentElement!.style, veil = (k: Shot["side"]) => Math.max(s.side === k ? 1 - ease(clamp((at.u - 0.4) / 0.4)) : 0, n?.side === k ? ease(clamp((at.u - 0.15) / 0.4)) : 0).toFixed(3);
    this.veils = [+veil("r") * (1 - this.dive), +veil("l")];
    root.setProperty("--l", (+veil("r") * (1 - this.dive)).toFixed(3)); document.documentElement.style.setProperty("--dive", this.dive.toFixed(3)); root.setProperty("--r", veil("l")); root.setProperty("--t", (+veil("c") * (1 - this.dive)).toFixed(3)); if (this.W < this.H) { this.cut = mix(this.plain(s), n ? this.plain(n) : 44, ease(at.u)); root.setProperty("--cut", `${this.cut.toFixed(1)}%`); }

    // Crux heads for the next mark a little before the camera gets there.
    const mark = u > 0.35 && n ? n : s; this.crux.goto(V((this.W < this.H && mark.tall?.crux) || mark.crux), mark.face * rad, mark.act); this.crux.gaze(this.mouse); this.crux.update(dt);
    this.key.position.set(this.crux.root.position.x + 4, 6, this.crux.root.position.z + 5); this.key.target = this.crux.root;

    // The light the reader started: through the cable, into the bench, along the wire, over to the window.
    const g = i + at.u, viaCable = this.flowTarget > 0 ? clamp(g - 1.0, 0, 2) / 2 : 0, wire = this.lit ? clamp((g - 3.05) / 2.9) : 0;
    this.flow = mix(this.flow, wire, 1 - Math.exp(-dt * 4)); const cu = (this.cable.material as T.ShaderMaterial).uniforms.head; cu.value = mix(cu.value, viaCable, 1 - Math.exp(-dt * 5)); (this.wire.material as T.ShaderMaterial).uniforms.head.value = this.flow > 0.001 ? 0.2 * clamp(this.flow * 12) + 0.8 * this.flow : 0;
    const N = this.bulbs.count, on = Math.round(this.flow * N); if (on !== this.halo.geometry.drawRange.count) { const x = new T.Color("#FFD9A0"), o = new T.Color("#5A668F"); for (let k = 0; k < N; k++) this.bulbs.setColorAt(k, k < on ? x : o); this.bulbs.instanceColor!.needsUpdate = true; this.halo.geometry.setDrawRange(0, on); }
    (this.halo.material as T.PointsMaterial).opacity = 0.28;
    // The parts seat themselves in the order the lesson gives, as the reader arrives.
    this.lid.rotation.x = this.shut.value; const on1 = 1 - clamp(this.shut.value / 1.2), sc = this.open(V(A.screen[0]).lerp(V(A.screen[2]), 0.5)); this.lampP.value[0].copy(sc).add(new T.Vector3(0, -0.25, 0.35)); this.lampC.value[0].set(0.1, 0.13, 0.3).multiplyScalar(0.3 * (0.7 + 0.6 * (1 - on1)));
    const seat = (k: number) => (this.calm ? 0 : (1 - clamp((g - 2.42 - k * 0.075) / 0.2)) ** 3), r1 = this.loose.r1, ld = this.loose.led1, R0 = V(A.spots.r1), L0 = V(A.spots.led1), sr = seat(0), sl = seat(1);
    r1.position.copy(R0).add(new T.Vector3(0.35 * this.seat.lift - sr * 0.6, sr * 2.6 + this.seat.lift * 0.75, this.seat.lift * 0.5)); r1.rotation.set(0, sr * 2 + this.seat.lift * 0.5, sr * 1.4 + this.seat.lift * 0.35); r1.visible = sr < 0.99; if (this.seat.lift > 0.5 && !this.calm) r1.position.y += Math.sin(time * 1.8) * 0.03;
    ld.position.copy(L0).add(new T.Vector3(sl * 0.5, sl * 2.8 + this.seat.drop, 0)); ld.rotation.set(sl, 0, -sl * 1.6); ld.visible = sl < 0.99;
    this.jumpers.forEach((j, k) => { const q = seat(j.id === "w1" ? 2 : j.id === "w2" ? 3 : 4 + k * 0.5); j.root.position.set(0, q * 2.4, -q * 0.4); j.root.visible = q < 0.99; });
    this.beads.visible = this.lit && !this.calm; if (this.beads.visible) { this.run = (this.run + dt * 0.3) % 1; const m = new T.Matrix4(), v = new T.Vector3(), w1 = this.jumpers.find((j) => j.id === "w1")!, w2 = this.jumpers.find((j) => j.id === "w2")!; for (let k = 0; k < 14; k++) { const c1 = k < 7 ? w1 : w2; c1.c.getPoint((this.run + (k % 7) / 7) % 1, v); this.beads.setMatrixAt(k, m.makeTranslation(v.x, v.y + 0.03, v.z)); } this.beads.instanceMatrix.needsUpdate = true; }
    const moving = cu.value > 0.01 && cu.value < 0.985; this.bead.visible = moving || (this.flow > 0.01 && this.flow < 0.98); if (this.bead.visible) this.paths[moving ? 0 : 1].getPointAt(clamp(moving ? cu.value : 0.2 + 0.8 * this.flow), this.bead.position);
    const beat = this.calm ? 1 : 0.75 + 0.25 * Math.sin(time * 3.4); (this.ring.material as T.MeshBasicMaterial).opacity = this.tile.up * beat; this.ring.visible = this.tile.up > 0.01;
    this.tiles.forEach((t) => { const q = t.userData.shadow as T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>; q.position.x = t.position.x; q.position.z = t.position.z - Math.sin(-t.rotation.x) * 0.35; q.position.y = 0.012 + (t.position.z < 1.4 && Math.abs(t.position.x - 2.7) < 1.7 ? 0.165 : 0); q.material.opacity = 0.42 * clamp(1 - (t.position.y - 0.1) * 0.6); });
    this.smoke.forEach((p) => { p.age += dt; const k = clamp(p.age / 1.6), m = p.s.material; if (p.age < 0 || k >= 1) { m.opacity = 0; return; } p.s.position.copy(this.ledGlow.position).addScaledVector(p.v, k * 1.6); p.s.position.x += Math.sin(k * 5 + p.v.x * 20) * 0.1 * k; p.s.scale.setScalar(0.25 + k * 1.1); m.opacity = 0.55 * Math.sin(Math.PI * Math.sqrt(k)); });
    for (let k = 0; k < 12; k++) this.pull.value[k] = mix(this.pull.value[k], this.want[k], 1 - Math.exp(-dt * 12));

    this.gl.render(this.scene, c); this.lay(i, at.u, dt);
    if (this.shown < 0) { this.shown = i; document.documentElement.dataset.room = "on"; }
    // A slow phone gets fewer pixels, never fewer frames.
    if (++this.frames > 40 && !this.still) { this.slow = mix(this.slow, ms, 0.06); if (this.slow > 27 && this.ratio > this.least) { this.ratio = Math.max(this.least, this.ratio * 0.85); this.slow = 16; this.frames = 0; this.gl.setPixelRatio(this.ratio); this.gl.setSize(this.W, this.H, false); } }
  };

  private q = new T.Vector3();
  private flat(p: T.Vector3): [number, number, number] { this.q.copy(p).project(this.cam); return [(this.q.x * 0.5 + 0.5) * this.W, (-this.q.y * 0.5 + 0.5) * this.H, this.q.z]; }
  private lay(i: number, u: number, dt: number) {
    const near = (s: number[]) => s.includes(i) || (u > 0.3 && s.includes(i + 1));
    for (const p of this.pins) {
      if (p.up) { const v = +(p.el.dataset.up ?? 0); p.high = this.calm ? v : mix(p.high, v, 1 - Math.exp(-dt * 9)); } // data-up says how far a card is off the screen, 0 to 1
      let on = near(p.scenes) && (!p.up || p.high > 0.01), pts: [number, number, number][] = [];
      if (on) { const out = p.book === undefined ? 0 : this.pull.value[p.book] * 0.55; pts = p.at.map((q, k) => (p.up ? q.clone().lerp(p.up[k], pop(p.high)) : q)).map((v) => this.flat(p.lid ? this.open(v) : out ? this.q.copy(v).setZ(v.z + out).clone() : v)); on = pts.every((x) => x[2] < 1) && pts.some((x) => x[0] > -200 && x[0] < this.W + 200 && x[1] > -200 && x[1] < this.H + 200) && (this.W > this.H || !!p.up || (pts[0][1] + pts[2][1]) / 2 > (this.H * (this.cut + 4)) / 100); }
      if (on !== p.on) { p.on = on; p.el.style.visibility = on ? "visible" : "hidden"; }
      if (on && p.el.classList.contains("pg")) p.el.style.opacity = `${p.scenes.includes(i) ? 1 - clamp(u * 5) : clamp(u * 5 - 4)}`; // the next words arrive where the notebook was
      else if (on) { // nothing pinned shows through the plain side while the room moves, but the screen stays bright while the camera goes into it
        const xs = pts.map((x) => x[0] / this.W); p.el.style.opacity = this.W < this.H ? "1" : `${(1 - Math.max(this.veils[1] * clamp((Math.max(...xs) - 0.98 + this.free) / 0.08), this.veils[0] * (1 - clamp(this.dive * 12)) * clamp((this.free - Math.min(...xs)) / 0.08))).toFixed(2)}`;
      }
      if (on) p.el.style.transform = `matrix3d(${onto(p.w, p.h, pts.map((x) => [x[0], x[1]] as P2)).map((v) => +v.toFixed(7)).join(",")})`;
    }
    for (const t of this.tags) { const on = near(t.scenes) && u < 0.6; if (on !== t.on) { t.on = on; t.el.style.visibility = on ? "visible" : "hidden"; } if (on) { const [x, y] = this.flat(t.at()); t.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; } }
  }
  stop() { this.dead = true; gsap.ticker.remove(this.tick); removeEventListener("resize", this.resize); removeEventListener("pointermove", this.move); this.gl.dispose(); delete document.documentElement.dataset.room; }
}

function dot() { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
function digit(n: number) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; x.fillStyle = "#171B36"; x.font = `600 104px ${getComputedStyle(document.querySelector(".cx")!).getPropertyValue("--font-jetbrains") || "monospace"}, monospace`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), 64, 70); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function rounded(p: T.Path, w: number, h: number, r: number) { const x = -w / 2, y = -h / 2; p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); }
