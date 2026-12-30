"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Play, Redo } from "@/brand/icons";
import type { Room } from "@/world/engine";
import A from "@/world/anchors.json";
import { NUMS, TARGET, clamp, current, pairs, run } from "@/world/math";
import { APP, COLLEGES, START } from "../new/links";
import { COURSES } from "./courses";
import { Lesson } from "./Lesson";
import { WEEK, layWeek } from "./week";

/** How much of the lesson scene is spent flying into the laptop before the lines start, on wide screens. */
const INTO = 0.6;
const LINES = run(), HERO = 0, RUN = 1, SLIP = 2, BENCH = 3, SHELF = 4, WEEKS = 5, END = 7;

/** Real HTML that lies on something in the room. Without the room it is an ordinary block in the picture area. */
function Pin({ room, at, w, h, scenes, book, lid, className = "", live = true, children }: { room: Room | null; at: number[][]; w: number; h: number; scenes: number[]; book?: number; lid?: boolean; className?: string; live?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) ref.current.inert = !!room && !live; }, [room, live]); // seen from another stop it is scenery, not a control
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the anchors are constants
  useEffect(() => (room && ref.current ? room.pin(ref.current, at, w, h, scenes, book, lid) : undefined), [room, w, h]);
  return <div ref={ref} className={`pin ${className}`} style={{ width: w, height: h }}>{children}</div>;
}
function Say({ room, scenes, children }: { room: Room | null; scenes: number[]; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => (room && ref.current ? room.tag(ref.current, room.crux.crown, scenes) : undefined), [room]);
  return <div ref={ref} className="say" role="status"><span>{children}</span></div>;
}

export function Journey() {
  const [room, setRoom] = useState<Room | null>(null), canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(false), [tall, setTall] = useState(false), [inside, setInside] = useState(false), [scene, setScene] = useState(0), [step, setStep] = useState(0);
  const [held, setHeld] = useState<number | null>(null), [busy, setBusy] = useState(false), [miss, setMiss] = useState<[number, number] | null>(null), [solved, setSolved] = useState<"you" | "crux" | null>(null);
  const [led, setLed] = useState<"off" | "on" | "burnt">("off"), [book, setBook] = useState(0), [off, setOff] = useState<number[]>([]);

  // The room arrives after the words are on screen. If it cannot, the page already works without it.
  useEffect(() => {
    let live = true, made: Room | null = null;
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || /2g/.test(net?.effectiveType ?? "") || new URLSearchParams(location.search).has("flat")) { setFlat(true); return; }
    const start = () => void import("@/world/engine").then(async ({ Room }) => {
      if (!live || !canvas.current) return;
      const dark = !!canvas.current.closest(".dark"); made = new Room(canvas.current, dark ? "night" : "day", matchMedia("(prefers-reduced-motion:reduce)").matches);
      await made.load(); if (live) { made.ringOn(true); setRoom(made); (window as unknown as { room?: Room }).room = made; }
    }).catch(() => { made?.stop(); made = null; if (live) setFlat(true); });
    const idle = typeof requestIdleCallback === "function", id = idle ? requestIdleCallback(start, { timeout: 1200 }) : +setTimeout(start, 300);
    return () => { live = false; if (idle) cancelIdleCallback(id); else clearTimeout(id); made?.stop(); };
  }, []);
  useEffect(() => {
    if (!room) return; const el = root.current!.closest(".cx")!, o = new MutationObserver(() => room.setMood(el.classList.contains("dark") ? "night" : "day"));
    o.observe(el, { attributes: true, attributeFilter: ["class"] }); return () => o.disconnect();
  }, [room]);

  // Scroll is the only clock: it says which scene we are in and how far the program has run.
  useEffect(() => {
    let raf = 0; const read = () => { raf = 0; const vh = innerHeight, all = root.current!.querySelectorAll<HTMLElement>("[data-scene]"); let at = 0;
      const soon = innerWidth < innerHeight ? 0.2 : 0.6;
      // Words wait until the plain area is ready for them, so they never cross the picture.
      all.forEach((s, i) => { const top = s.getBoundingClientRect().top / vh; if (top < 0.5) at = i; s.querySelector<HTMLElement>(".tx")!.style.opacity = `${1 - clamp((top - 0.04) / soon)}`; }); setScene(at);
      const upright = innerWidth < innerHeight, dives = !upright && document.documentElement.dataset.room === "on", r = all[RUN].getBoundingClientRect(), t = clamp(-r.top / (r.height - vh)), from = dives ? INTO : 0;
      setTall(upright); setInside(dives && t > 0.42 && r.bottom > vh * 0.6); setStep(clamp(Math.floor(((t - from) / (1 - from)) * LINES.length), 0, LINES.length - 1)); };
    const on = () => { raf ||= requestAnimationFrame(read); }; read(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);

  const go = useCallback((i: number, part = 0) => { const s = root.current!.querySelectorAll<HTMLElement>("[data-scene]")[i], top = s.getBoundingClientRect().top + scrollY; scrollTo({ top: top + part * (s.offsetHeight - innerHeight) + 2, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }, []);
  const line = (k: number) => { const from = tall || flat ? 0 : INTO; go(RUN, from + ((k + 0.5) / LINES.length) * (1 - from)); };
  const finish = useCallback((by: "you" | "crux", pair: number[]) => { setHeld(null); setSolved(by); if (room) { setBusy(true); room.solve(pair, () => setBusy(false)); } }, [room]);
  const tap = (i: number) => {
    if (busy || solved) return;
    if (held === null) { setHeld(i); room?.pick(i, true); return; }
    if (held === i) { setHeld(null); room?.pick(i, false); return; }
    room?.pick(i, true); const p = [held, i].sort((a, b) => a - b) as [number, number]; setHeld(null);
    if (pairs(NUMS[p[0]], NUMS[p[1]])) { finish("you", p); return; }
    setMiss([NUMS[p[0]], NUMS[p[1]]]); if (room) { setBusy(true); room.topple(p, () => setBusy(false)); }
  };
  const again = () => { setSolved(null); room?.unsolve(); };
  const press = useCallback((ohm: number | null) => { room?.power(ohm); setLed(ohm ? "on" : "burnt"); }, [room]);
  const refit = useCallback(() => { room?.refit(); setLed("off"); }, [room]);
  // Anyone who scrolls past a task still sees it done, by Crux.
  useEffect(() => { if (scene >= RUN && !solved) finish("crux", [NUMS.indexOf(6), NUMS.indexOf(4)]); if (scene > BENCH && led !== "on") { if (led === "burnt") refit(); press(220); } }, [scene, solved, led, finish, press, refit]);
  // If the room turns up after someone has already solved it, catch it up.
  useEffect(() => { if (room && solved) room.solve([NUMS.indexOf(6), NUMS.indexOf(4)], () => {}); if (room && led === "on") room.power(220); }, [room]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = (i: number) => { setBook(i); room?.book(i); };
  useEffect(() => { if (scene !== SHELF) room?.book(-1); else room?.book(book); }, [scene, room, book]);

  const L = LINES[step], slip = miss ?? [7, 1], c = COURSES[book], days = layWeek(off);
  const word = held !== null ? `${NUMS[held]} needs a partner.` : solved ? "6 and 4. That is it." : miss ? `${miss[0]} and ${miss[1]} make ${miss[0] + miss[1]}. Try again.` : `I'm Crux.\nTap two that make ${TARGET}.`;

  return (
    <div ref={root} className={`jy${flat ? " flat" : ""}`}>
      <canvas ref={canvas} className="world" aria-hidden="true" />
      <div className="dim" aria-hidden="true"><i className="l" /><i className="r" /><i className="t" /></div>

      <Scene id="hero">
        <div className="tx">
          <h1>The placement buddy who knows you inside out.</h1>
          <p>Crux remembers what you can solve, where you slip and how much time you have. So every day starts with the right next step.</p>
          <div className="row">
            {solved ? <button type="button" className="btn next" onClick={() => go(RUN)}><Play /> See it run</button> : <a className="btn" href={START}>Start free</a>}
            {solved ? <button type="button" className="btn line" onClick={again}><Redo /> Again</button> : <span className="hint">Or try one now. Tap two numbers that make {TARGET}.</span>}
          </div>
        </div>
        <div className="pic tiles" role="group" aria-label={`Tap two numbers that make ${TARGET}`}>
          {NUMS.map((n, i) => <Tile key={i} n={n} i={i} room={room} held={held === i} done={!!solved && (n === 6 || n === 4)} onTap={tap} off={!!solved} />)}
        </div>
        <Say room={room} scenes={[HERO]}>{word}</Say>
      </Scene>

      <Scene id="run">
        <div className="tx" ref={(el) => { if (el) el.inert = inside; }}>
          <h2>{solved === "you" ? "Your two taps are a program." : "Two taps are a program."}</h2>
          <p>This is the lesson as it is in Cruxion. Every line lights up as it runs, on the same numbers you just saw.{!tall && " Interviewers ask this one. It is called Two Sum."}</p>
          {(tall || flat) && <p className="now" aria-live="polite">{L.say}</p>}
          <div className="row">{!(tall || flat) ? <button type="button" className="btn next" onClick={() => line(0)}><Play /> Open the lesson</button> : step < LINES.length - 1 ? <button type="button" className="btn next" onClick={() => line(step + 1)}>Next line <ArrowDown /></button> : <button type="button" className="btn next" onClick={() => go(SLIP)}>What if you slip? <ArrowDown /></button>}</div>
        </div>
        <div className="pic"><Pin room={room} at={A.screen} w={tall ? 640 : 1440} h={tall ? 416 : 936} scenes={[HERO, RUN, END]} lid live={inside} className="ide">
          <div className="mac" aria-hidden="true"><b>Cruxion</b><span>Lesson</span><span>View</span><i /><time>Tue 9:41</time></div>
          <Lesson lines={LINES} step={step} mini={tall} live={inside} onNext={() => line(step + 1)} onBack={() => line(step - 1)} onEnd={() => line(LINES.length - 1)} onDone={() => go(SLIP)} />
        </Pin></div>
      </Scene>

      <Scene id="slip">
        <div className="tx">
          <h2>Get it wrong. That is the useful part.</h2>
          <p>Crux writes each slip in your notebook with the reason. Three days later it asks again, until you stop making it.</p>
          <p className="now">{miss ? `This page is yours. You tried ${miss[0]} and ${miss[1]}.` : "You made no slip, so here is a common one."}</p>
        </div>
        <div className="pic book">
          <Pin room={room} at={A.pageL} w={408} h={680} scenes={[SLIP]} className="pg"><h3>What happened</h3><p className="big">{slip[0]} + {slip[1]} = {slip[0] + slip[1]}</p><p>The target was {TARGET}.</p><h3>Why</h3><p>You added first and checked after.</p></Pin>
          <Pin room={room} at={A.page} w={408} h={680} scenes={[SLIP]} className="pg"><h3>Try this</h3><p>Hold one number. Ask what it still needs.</p><p className="big">{TARGET} − {slip[0]} = <mark>{TARGET - slip[0]}</mark></p><ul><li>Today: practising</li><li>In three days: asked again</li><li>Then: settled</li></ul></Pin>
        </div>
      </Scene>

      <Scene id="bench">
        <div className="tx">
          <h2>Break things that cost nothing.</h2>
          <p>Wire a real Arduino in your browser. Forget the resistor and the LED burns out, as it would on your desk. A new one is free.</p>
          <p className="now" role="status">{led === "on" ? `${current(220)} mA. Right for an LED.` : led === "burnt" ? "Too much current. The LED burned out." : "Power the LED. Pick a way."}</p>
          <div className="row">
            {led === "burnt" ? <button type="button" className="btn next" onClick={refit}><Redo /> Fit a new LED</button>
              : <><button type="button" className={`btn${led === "off" ? " next" : ""}`} aria-pressed={led === "on"} onClick={() => press(220)}>With a resistor</button><button type="button" className="btn line" onClick={() => { if (led === "on") refit(); press(null); }}>Without one</button></>}
          </div>
        </div>
      </Scene>

      <Scene id="shelf">
        <div className="tx">
          <h2>Start from zero, or from where you are.</h2>
          <div className="course" key={c.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/room/covers/${c.id}.svg`} alt="" width={200} height={116} loading="lazy" />
            <div><h3>{c.name}</h3><p>{c.line}</p></div>
          </div>
          <div className="row"><a className="btn" href={`${APP}/learn?course=${c.id}`}>Start this one <ArrowRight /></a></div>
        </div>
        <div className="pic spines">
          {COURSES.map((k, i) => <Pin key={k.id} room={room} at={A.books[i]} w={42} h={200} scenes={[HERO, SHELF, WEEKS]} live={scene === SHELF} book={i} className="spine"><button type="button" style={{ background: room ? undefined : k.hue }} aria-pressed={i === book} onClick={() => show(i)} onFocus={() => show(i)} onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}>{k.name}</button></Pin>)}
        </div>
      </Scene>

      <Scene id="week">
        <div className="tx">
          <h2>Fits between classes.</h2>
          <p>Crux plans seven days around your timetable. Exam coming up? Tap a day to take it off and the work moves along.</p>
          <p className="now" role="status">{off.length ? `${off.map((d) => WEEK[d]).join(", ")} off. ${days.left ? `${days.left} moves to next week.` : "Everything still fits."}` : "Five short sessions. Two days to rest."}</p>
        </div>
        <div className="pic days">
          {WEEK.map((d, i) => { const t = days.plan[i]; return <Pin key={d} room={room} at={A.days[i]} w={180} h={162} scenes={[HERO, SHELF, WEEKS]} live={scene === WEEKS} className="day"><button type="button" aria-pressed={off.includes(i)} onClick={() => setOff((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i].sort()))}><b>{d}</b><span>{off.includes(i) ? "Day off" : t ? t.name : "Rest"}</span>{t && !off.includes(i) && <small>{t.min} min</small>}</button></Pin>; })}
        </div>
      </Scene>

      <Scene id="class">
        <div className="tx">
          <h2>Bring your whole class.</h2>
          <p>Teachers see who is moving and who is stuck, section by section, while there is still time to help.</p>
          <ul className="roll" aria-label="A sample section">
            <li><b>Section A, sample</b><span>24 of 60 need help</span></li>
            <li><span>Loops</span><i style={{ width: "82%" }} /><em>Most have it</em></li>
            <li><span>Functions</span><i style={{ width: "61%" }} /><em>Getting there</em></li>
            <li className="low"><span>Recursion</span><i style={{ width: "28%" }} /><em>Teach again</em></li>
          </ul>
          <div className="row"><a className="btn" href={COLLEGES}>For colleges <ArrowRight /></a></div>
        </div>
      </Scene>

      <Scene id="end">
        <div className="tx">
          <h2>Ready when you are.</h2>
          <p>Start with one small problem. Crux sees how it goes and picks what comes next. The first lesson needs no account.</p>
          <div className="row"><a className={`btn${scene === END ? " next" : ""}`} href={START}>Start free</a></div>
        </div>
      </Scene>
    </div>
  );
}

const Scene = ({ id, children }: { id: string; children: React.ReactNode }) => <section data-scene={id} className={`sc sc-${id}`}><div className="stick"><div className="still" />{children}</div></section>;

function Tile({ n, i, room, held, done, off, onTap }: { n: number; i: number; room: Room | null; held: boolean; done: boolean; off: boolean; onTap: (i: number) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => (room && ref.current ? room.pin(ref.current, room.face(i), 74, 92, [HERO]) : undefined), [room, i]);
  return <button ref={ref} type="button" className={`pin tile${held ? " held" : ""}${done ? " done" : ""}`} aria-pressed={held} aria-disabled={off} onClick={() => onTap(i)}><span>{n}</span></button>;
}
