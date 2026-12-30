"use client";
import { useRef } from "react";
import { Contrast, Menu } from "@/brand/icons";
import { Wordmark } from "@/brand/Wordmark";
import { COLLEGES, PRICING, SIGN_IN, START } from "../new/links";

/** Runs before anything is painted, so nobody sees the wrong light. */
const LOOK = `(function(e){var s=null;try{s=localStorage.getItem("cx-look")}catch(x){}if(s?s==="dark":matchMedia("(prefers-color-scheme:dark)").matches)e.classList.add("dark")})(document.currentScript.parentElement)`;
const NAV: [string, string][] = [["Courses", START], ["Colleges", COLLEGES], ["Pricing", PRICING]];

export function Frame({ fonts, children }: { fonts: string; children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const flip = () => { const dark = el.current!.classList.toggle("dark"); try { localStorage.setItem("cx-look", dark ? "dark" : "light"); } catch {} };
  return (
    <div ref={el} className={`cx ${fonts}`} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: LOOK }} />
      <header className="hd">
        <a href="/home" className="hd-b" aria-label="Cruxion home"><Wordmark /></a>
        <nav aria-label="Main">{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
        <div className="hd-s">
          <button type="button" className="ic" aria-label="Switch between day and night" onClick={flip}><Contrast /></button>
          <a className="btn line in" href={SIGN_IN}>Sign in</a>
          <a className="btn" href={START}>Start free</a>
          <details><summary className="ic" aria-label="Menu"><Menu /></summary><div>{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}<a href={SIGN_IN}>Sign in</a></div></details>
        </div>
      </header>
      {children}
    </div>
  );
}
