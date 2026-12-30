import type { Metadata } from "next";
import "@/brand/tokens.css";
import "../new.css";
import "./brand.css";
import { DEEP_WALL, Facets, LIGHT_WALL } from "@/brand/Facets";
import { fontVars } from "@/brand/fonts";
import { Wordmark } from "@/brand/Wordmark";
import { ArrowRight } from "@/brand/icons";
import { Shell } from "../Shell";

export const metadata: Metadata = { title: "Cruxion brand", robots: { index: false, follow: false } };

const COLOURS = [["Ground", "--g", "Behind everything"], ["Paper", "--w", "Cards"], ["Ink", "--ink", "Words"], ["Press", "--cta", "The button to press"], ["Gold", "--apr", "The answer, or what is next"], ["Right", "--ok", "It worked"], ["Quiet", "--mut", "Not yet"]];
const CRUX = [["wave", "Hello", "First meeting, empty pages"], ["laptop", "Doing", "Working along with you"], ["pencil", "Thinking", "Hints and notes"], ["cheer", "Won", "Only for something earned"], ["mug", "Stuck", "When a step goes wrong"], ["wait", "Waiting", "Loading, or you were away"]];
const PLACES = [["Website", "Crux acts. Faceted walls, one big moment on each page."], ["App", "Crux guides. Facets on covers only, plain ground behind lessons."], ["College pages", "Crux explains. Same colours, calmer, one Crux line a page."], ["Email and certificates", "One Crux, one button, same type and wordmark."]];
const RULES = ["One thing glows on a screen, and it is the next thing to press.", "Gaps are 4, 8, 12, 16, 24 or 32.", "Corners are 4, 8, 12, 16 or 24.", "Icons are 20px with one line weight.", "Text starts from the left. Headings are short.", "Flat facets for depth. No gradients, no neon.", "Things have weight. Nothing plays before you are ready.", "Plain words. Only claims we can show."];

export default function Brand() {
  return (
    <Shell fonts={fontVars}>
      <main className="bd">
        <section className="bd-top"><Facets seed={3} h={520} ny={4} fills={LIGHT_WALL} /><div><h1>One Cruxion, everywhere.</h1><p>The same few parts on the website, in the app, on college pages and in email.</p></div></section>
        <section><h2>Wordmark</h2><div className="bd-two"><div className="bd-mark"><Wordmark /></div><div className="cx dark bd-mark"><Wordmark /></div></div><p>Never stretched, recoloured, animated or redrawn.</p></section>
        <section><h2>Colour</h2><div className="bd-grid">{COLOURS.map(([n, v, use]) => <div key={v}><span className="bd-sw" style={{ background: `var(${v})` }} /><b>{n}</b><small>{use}</small></div>)}</div></section>
        <section><h2>Type</h2><p className="bd-type">Lexend for words</p><p className="bd-type mono">JetBrains Mono for code</p></section>
        <section><h2>Facets</h2><div className="bd-two"><div className="bd-facet"><Facets seed={3} nx={5} ny={3} w={600} h={220} fills={LIGHT_WALL} /></div><div className="bd-facet"><Facets seed={11} nx={5} ny={3} w={600} h={220} fills={DEEP_WALL} /></div></div></section>
        <section><h2>Crux</h2><p>One character, six moods. Crux reacts to what you did. It never just decorates.</p><div className="bd-grid six">{CRUX.map(([a, n, use]) => <div key={a}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/crux27/crux-${a}.svg`} alt="" width={112} height={112} loading="lazy" /><b>{n}</b><small>{use}</small></div>)}</div></section>
        <section><h2>Rules</h2><ol className="bd-rules">{RULES.map((r) => <li key={r}>{r}</li>)}</ol></section>
        <section><h2>Where it shows up</h2><dl className="bd-places">{PLACES.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl><a className="btn" href="/new">See it in action<ArrowRight /></a></section>
      </main>
    </Shell>
  );
}
