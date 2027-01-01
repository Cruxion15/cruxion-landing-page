"use client";
import { useEffect, useRef, useState } from "react";
import type { Room } from "@/world/engine";
import A from "@/world/anchors.json";
import { clamp } from "@/world/math";
import { COLLEGE } from "@/world/shots";
import { Pin, Scene, useRoom } from "../home/Pin";
import { H, W, corners, put, type Place, type Rect, type Rise } from "./lift";

/** What the laptop shows at each stop. The pictures are the app's own screens, filled with a made-up college. */
interface Stop { id: string; h: string; p: string; shows: [name: string, screen: string, line?: string][] }
const STOPS: Stop[] = [
  { id: "ready", h: "Know who is ready before the companies come.", p: "Cruxion trains your students, tests them like a real drive, and shows you who still needs help while there is time.", shows: [["Principal", "principal"]] },
  { id: "practise", h: "They practise it here first.", p: "", shows: [["Coding", "coding", "They watch the code run, line by line, before they write their own."], ["Aptitude", "aptitude", "Every shortcut is drawn first. Then they try it."], ["SQL", "sql", "Real questions on a real table, with the answer landing beside it."], ["Electronics", "electronics", "An Arduino bench in the browser. Parts can burn, and nothing is lost."], ["System design", "system-design", "They watch a live system take the load, then fix what breaks."]] },
  { id: "test", h: "Then a test like the real day.", p: "", shows: [["Aptitude", "test-aptitude", "One sitting and one clock. Aptitude and core subjects first."], ["Code", "test-code", "Sample tests as they work, hidden tests when they submit."], ["SQL", "test-sql", "Real tables, real results. They see at once if it matches."], ["Explain", "test-explain", "They explain the lines they wrote, in their own words."]] },
  { id: "lock", h: "Leave the screen, and it locks.", p: "It opens again only with the invigilator's password. The time is written down and the clock keeps running.", shows: [["Locked", "lock"]] },
  { id: "report", h: "Every student sees why.", p: "", shows: [["The result", "report", "Where they stand, what slipped, and what to fix first."], ["Every question", "review", "Their answer, the right one, and the full working."], ["Their code", "code-review", "The exact line that broke, and how to fix it."]] },
  { id: "people", h: "See who is slipping. Act the same day.", p: "", shows: [["HOD", "follow", "Who went quiet, who is calling them, and who is back on track."], ["Principal", "placement", "Every section against the drives on the calendar."], ["Dean", "dean", "Sections side by side, so help goes where it is needed."], ["Teacher", "teacher", "Who to call today, and what to say."]] },
];
const ALL = STOPS.map((_, i) => i);

/** Pieces that pop off the screen as the reader scrolls: the app's own cards, cut at their real edges and corners. `wide` and `tall` say where a piece goes on each kind of screen; without one it stays put there. */
interface Card { img: string; r: Rect; round: number; wide?: Rise; tall?: Place }
const f = (dx: number, dz: number, s: number, out = 1.15): Rise => ({ out, dx, dz, s });
const CARDS: Card[] = [
  { img: "principal-0", r: [225.27, 14.08, 760.83, 195.06], round: 24, wide: f(0, -0.14, 1.08, 0.7) },
  { img: "principal-1", r: [610.95, 391.5, 182.3, 96.41], round: 16, wide: f(-1.5, 0.05, 1.6, 0.8), tall: [0.5, 0.24, 0.62] },
  { img: "principal-2", r: [803.8, 391.5, 182.3, 96.41], round: 18, wide: f(0.62, -0.2, 1.6, 0.8), tall: [0.5, 0.76, 0.62] },
  { img: "coding-0", r: [658.6, 137.5, 530.74, 484.72], round: 16, wide: f(-0.3, 0.02, 1.25) },
  { img: "aptitude-0", r: [341.41, 427.81, 614.78, 102.23], round: 16, wide: f(-0.2, 0.05, 1.7), tall: [0.99, 0.5, 0.55] },
  { img: "sql-0", r: [256.5, 198.39, 355.78, 236.31], round: 18, wide: f(0.1, -0.2, 2.1), tall: [0.97, 0.5, 0.52] },
  { img: "electronics-0", r: [365.44, 247.31, 492.8, 277.19], round: 22, wide: f(-0.1, 0, 1.75), tall: [0.97, 0.5, 0.55] },
  { img: "system-design-0", r: [267.5, 443.2, 164.25, 99.92], round: 16, wide: f(-0.15, 0, 2.6), tall: [0.48, 0.25, 0.6] },
  { img: "system-design-1", r: [791.92, 443.2, 164.27, 99.92], round: 16, wide: f(-0.1, 0, 2.6), tall: [0.48, 0.75, 0.6] },
  { img: "test-aptitude-0", r: [931.73, 177, 320.27, 501], round: 16, wide: f(0.05, 0, 1.35) },
  { img: "test-code-0", r: [715.53, 643, 269.23, 72], round: 12, wide: f(-1.2, 0.2, 2), tall: [0.8, 0.5, 0.4] },
  { img: "test-code-1", r: [994.77, 643, 269.23, 72], round: 12, wide: f(-0.4, 0.2, 2), tall: [0.8, 0.5, 0.78] },
  { img: "test-sql-0", r: [421, 481, 859, 213], round: 14, wide: f(-0.1, 0.15, 1.3) },
  { img: "test-explain-0", r: [851.73, 386, 396.27, 180], round: 14, wide: f(-0.35, 0, 1.9), tall: [0.98, 0.5, 0.55] },
  { img: "lock-0", r: [584.08, 338.5, 495.92, 74], round: 12, wide: f(-0.35, 0.2, 1.85), tall: [0.99, 0.5, 0.4] },
  { img: "lock-1", r: [584.08, 458.5, 495.92, 66], round: 14, wide: f(-0.35, -0.08, 1.85), tall: [0.99, 0.5, 0.72] },
  { img: "report-0", r: [32, 233, 392, 222], round: 16, wide: f(-0.75, 0.05, 1.3), tall: [0.9, 0.5, 0.55] },
  { img: "report-1", r: [444, 233, 392, 222], round: 16, wide: f(0, 0.3, 1.35, 0.9) },
  { img: "report-2", r: [856, 233, 392, 222], round: 16, wide: f(0.75, 0.05, 1.3) },
  { img: "review-0", r: [113, 528, 860, 101], round: 14, wide: f(0.25, 0, 1.45) },
  { img: "code-review-0", r: [59, 394, 554, 54], round: 12, wide: f(0.8, 0, 2.1), tall: [0.99, 0.5, 0.6] },
  { img: "follow-0", r: [225.27, 167.64, 182.3, 72.98], round: 18, wide: f(0.05, 0.1, 2.4), tall: [0.8, 0.5, 0.29] },
  { img: "follow-1", r: [803.8, 167.64, 182.3, 72.98], round: 18, wide: f(0.05, 0.1, 2.4), tall: [0.8, 0.5, 0.84] },
  { img: "placement-0", r: [225.27, 235.05, 760.83, 159.94], round: 24, wide: f(0.15, 0, 1.4) },
  { img: "dean-0", r: [483.56, 174.67, 244.22, 272.8], round: 16, wide: f(0, 0, 1.7), tall: [0.62, 0.5, 0.55] },
  { img: "teacher-0", r: [225.27, 14.08, 760.83, 172.5], round: 24, wide: f(0.15, -0.3, 1.35) },
  // Pieces for upright screens only: smaller, so their words stay large on a phone.
  { img: "coding-m0", r: [659, 137.5, 350, 199], round: 16, tall: [0.97, 0.5, 0.55] },
  { img: "test-aptitude-m0", r: [730, 11, 219, 46], round: 23, tall: [0.62, 0.5, 0.16] },
  { img: "test-aptitude-m1", r: [932, 177, 320, 178], round: 16, tall: [0.9, 0.5, 0.72] },
  { img: "test-sql-m0", r: [12, 148, 400, 250], round: 16, tall: [0.92, 0.5, 0.42] },
  { img: "test-sql-m1", r: [1048, 489, 216, 30], round: 15, tall: [0.8, 0.5, 1.02] },
  { img: "review-m0", r: [113, 384, 280, 56], round: 12, tall: [0.86, 0.5, 0.4] },
  { img: "review-m1", r: [403, 384, 280, 56], round: 12, tall: [0.86, 0.5, 0.72] },
  { img: "placement-m0", r: [225, 235, 190, 160], round: 24, tall: [0.49, 0.25, 0.55] },
  { img: "placement-m1", r: [416, 235, 190, 160], round: 24, tall: [0.49, 0.75, 0.55] },
  { img: "teacher-m0", r: [225, 539, 374, 228], round: 24, tall: [0.98, 0.5, 0.55] },
];
/** Which screen a card belongs to, and its turn among that screen's cards. */
const OF = CARDS.map((c) => ({ screen: c.img.replace(/-m?\d$/, ""), turn: +c.img.slice(-1) }));
const LIFT = CARDS.map((c) => ({ at: corners(c.r), wide: corners(c.r, c.wide), tall: corners(c.r, c.tall && put(c.r, c.tall)) }));
const clear = (r: Room) => { r.free = -1; r.clear(); }, src = (s: string, w: number) => `/room/screens/${s}-${w}.webp`;

export function College() {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null), [room, flat] = useRoom(canvas, clear, COLLEGE);
  const [scene, setScene] = useState(0), [part, setPart] = useState(0), [tall, setTall] = useState(false), [seen, setSeen] = useState(["principal"]);

  // Scroll is the only clock: it says which stop we are at and which screen is on.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches; let raf = 0; const read = () => {
      raf = 0; const vh = innerHeight, upright = innerWidth < vh, all = root.current!.querySelectorAll<HTMLElement>("[data-scene]"); let at = 0;
      all.forEach((s, i) => { const top = s.getBoundingClientRect().top / vh; if (top < 0.5) at = i; s.querySelector<HTMLElement>(".tx")!.style.opacity = `${1 - clamp((top - 0.04) / (upright ? 0.2 : COLLEGE[i].side === "c" ? 0.1 : 0.6))}`; }); // words wait until the plain area is ready for them
      const r = all[at].getBoundingClientRect(), n = STOPS[at].shows.length, along = clamp(-r.top / Math.max(1, r.height - vh)) * n, k = Math.min(n - 1, Math.floor(along)), t = along - k; setTall(upright); setScene(at); setPart(k);
      all[0].querySelector<HTMLElement>(".tx")!.style.visibility = !at && !upright && t > 0.5 && document.documentElement.dataset.room ? "hidden" : ""; // the camera is inside the laptop, so the first words are gone
      const now = STOPS[at].shows[k][1], cards = root.current!.querySelectorAll<HTMLElement>(".card"), slots = root.current!.querySelectorAll<HTMLElement>(".slot");
      OF.forEach((c, i) => { // each piece pops out in turn, waits to be read, and goes back in before the screen changes
        const from = at ? 0.1 : upright ? 0.02 : 0.5, rise = still ? 1 : clamp((t - from - c.turn * 0.1) / (at ? 0.2 : 0.14)), up = c.screen !== now || !CARDS[i][upright ? "tall" : "wide"] ? 0 : Math.min(rise, still ? 1 : clamp((1 - t) / 0.1)); // at the start the camera goes in first
        cards[i].dataset.up = up.toFixed(3); slots[i].style.opacity = `${clamp(up * 5)}`;
      });
    };
    const on = () => { raf ||= requestAnimationFrame(read); }; read(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  // Screens are fetched one stop ahead, never all at once.
  useEffect(() => { if (scene === 0 && scrollY < 40 && !room) return; setSeen((s) => { const next = STOPS.slice(Math.max(0, scene - 1), scene + 2).flatMap((q) => q.shows.map((x) => x[1])).filter((x) => !s.includes(x)); return next.length ? [...s, ...next] : s; }); }, [scene, room]);

  const now = STOPS[scene].shows[part]?.[1] ?? STOPS[scene].shows[0][1];

  return (
    <div ref={root} className={`jy co at-${COLLEGE[scene].side}${scene ? " on" : ""}${flat ? " flat" : ""}`}>
      <canvas ref={canvas} className="world" aria-hidden="true" />
      <div className="show" aria-hidden="true">
        <Pin room={room} at={A.screen} w={W} h={H} scenes={ALL} lid live={false} className="ide">
          <div className="mac"><b>Cruxion</b><span>Lesson</span><span>View</span><i /><time>Tue 9:41</time></div>
          <div className="scr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {seen.map((s) => <img key={s} src={src(s, 1280)} srcSet={`${src(s, 1280)} 1280w, ${src(s, 2560)} 2560w`} sizes="(max-aspect-ratio:1/1) 100vw, 60vw" alt="" width={1280} height={800} className={s === now ? "on" : ""} />)}
            {CARDS.map((c, i) => <i key={i} className="slot" style={{ left: c.r[0], top: c.r[1], width: c.r[2], height: c.r[3], borderRadius: c.round }} />)}
          </div>
        </Pin>
        {CARDS.map((c, i) => (
          <Pin key={i} room={room} at={LIFT[i].at} up={tall ? LIFT[i].tall : LIFT[i].wide} w={c.r[2] * 2} h={c.r[3] * 2} scenes={ALL} lid live={false} className="card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {seen.includes(OF[i].screen) && c[tall ? "tall" : "wide"] && <img src={`/room/screens/cards/${c.img}.webp`} alt="" style={{ borderRadius: c.round * 2 }} />}
          </Pin>
        ))}
      </div>

      {/* After the screens, so the plain area for words lies over them too. */}
      <div className="dim" aria-hidden="true"><i className="l" /><i className="r" /><i className="t" /></div>

      {STOPS.map((s, i) => {
        const k = i === scene ? part : 0, Title = i ? "h2" : "h1", line = s.shows[k]?.[2];
        return (
          <Scene key={s.id} id={s.id}>
            <div className="tx">
              <Title>{s.h}</Title>
              {s.p && <p>{s.p}</p>}
              {line && <div className="bit" key={k} aria-live="polite">{s.shows.length > 1 && <h3>{s.shows[k][0]}</h3>}<p>{line}</p></div>}
              {!i && <a className="btn" href="#talk">Talk to us</a>}
            </div>
          </Scene>
        );
      })}
    </div>
  );
}
