"use client";
/** The app's own lesson player, level 7 of Two Sum, running on the reader's six numbers. Layout and wording follow the product. */
import { ArrowLeft, Check, Redo, Side, Theme } from "@/brand/icons";
import { CODE, NUMS, TARGET, type Line } from "@/world/math";

const KEY = /\b(def|for|in|if|return)\b|\b(\d+)\b/g;
const tint = (t: string) => { const out: React.ReactNode[] = []; let from = 0; for (const m of Array.from(t.matchAll(KEY))) { out.push(t.slice(from, m.index), <b key={m.index} className={m[1] ? "kw" : "nu"}>{m[0]}</b>); from = m.index! + m[0].length; } out.push(t.slice(from)); return out; };

export function Lesson({ lines, step, mini, live, onNext, onBack, onEnd, onDone }: { lines: Line[]; step: number; mini: boolean; live: boolean; onNext: () => void; onBack: () => void; onEnd: () => void; onDone: () => void }) {
  const f = lines[step], end = step === lines.length - 1, rows = lines.slice(0, step + 1);
  const code = (
    <div className="ls-src">
      <div className="ls-bar"><span>{step + 1} of {lines.length}</span>{!mini && <><button type="button" onClick={onEnd} hidden={end}>Skip to end</button><span className="ls-pill">Python 3</span></>}</div>
      <pre>{CODE.map((t, k) => <code key={k} className={k + 1 === f.line ? "hot" : ""}><em>{k + 1}</em>{tint(t)}{k + 1 === f.line && f.ok !== null && <q className={f.ok ? "y" : ""}>{f.ok ? "yes" : "no"}</q>}</code>)}</pre>
    </div>);
  const board = (
    <div className="ls-board">
      <span className="ls-gv">target = {TARGET}</span>
      <div className="ls-rl"><b>nums</b><div>{NUMS.map((n, k) => <span key={k} className="ls-ce"><i className={end && f.pair.includes(k) ? "win" : ""}>{n}</i><small>{k}</small>{f.i === k && <u>i</u>}</span>)}</div></div>
      <div className="ls-rl"><b>seen</b><div>{f.seen.length ? f.seen.map(([n, k]) => <span key={k} className="ls-ce"><i className={f.line === 6 && k === f.i ? "now" : ""}>{n}: {k}</i></span>) : <span className="ls-no">empty</span>}</div></div>
      {!mini && <div className="ls-tw"><table><thead><tr><th>line</th><th>i</th><th>x</th><th>check</th></tr></thead><tbody>{rows.slice(-7).map((r, k, a) => <tr key={rows.length - a.length + k} className={k === a.length - 1 ? "now" : ""}><th>{r.line}</th><td className={r.line === 3 ? "hot" : ""}>{r.i ?? ""}</td><td className={r.line === 3 ? "hot" : ""}>{r.i === null ? "" : NUMS[r.i]}</td><td>{r.ok === null ? "" : r.ok ? "yes" : "no"}</td></tr>)}</tbody></table></div>}
    </div>);
  if (mini) return <div className="ls mini"><div className="ls-duo">{code}{board}</div></div>;
  return (
    <div className="ls">
      <div className="ls-rail"><i className="sq"><ArrowLeft /></i><i className="sq"><Side /></i>{[1, 2, 3, 4, 5, 6].map((k) => <i key={k} className="dot"><Check /></i>)}<i className="sq"><i className="dot on" /></i><i className="sq end"><Theme /></i></div>
      <div className="ls-main">
        <header><strong>Two Sum</strong><span>Step 7 of 7</span><i className="seg">{Array.from({ length: 7 }, (_, k) => <i key={k} className={k === 6 ? "on" : ""} />)}</i></header>
        <div className="ls-stage">
          <div className="ls-hd"><div><small>Level 7 of 7</small><h3>Watch the code run, line by line</h3></div><span className="ls-pill"><Redo /> Replay</span><span className="ls-pill">Symbols</span></div>
          <div className="ls-duo">{code}{board}</div>
          {/* eslint-disable-next-line @next/next/no-img-element -- the site serves Crux as a plain file everywhere */}
          <div className="ls-talk"><img src={`/crux27/crux-${end ? "cheer" : "laptop"}.svg`} alt="" width={72} height={72} /><p aria-live={live ? "polite" : "off"}>{f.say}</p></div>
        </div>
        <div className="ls-foot"><span className="ls-pill">Show me simpler</span><span className="grow" /><button type="button" className="ls-pill" onClick={onBack} disabled={!step}>Back</button>
          <button type="button" className="ls-go" onClick={end ? onDone : onNext}>{end ? "What if you slip?" : "Next line"}</button></div>
      </div>
      <div className="ls-rail"><i className="sq"><Side /></i>{/* eslint-disable-next-line @next/next/no-img-element */}<i className="sq"><img src="/crux27/crux-wave.svg" alt="" width={36} height={36} /></i></div>
    </div>);
}
