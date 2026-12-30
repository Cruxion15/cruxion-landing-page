"use client";
import { useEffect, useState } from "react";
import { Contrast } from "@/brand/icons";
import { Wordmark } from "@/brand/Wordmark";
import { COLLEGES, PRICING, SIGN_IN, START } from "./links";

export function Shell({ fonts, children }: { fonts: string; children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  useEffect(() => { const saved = localStorage.getItem("cx-look"); setDark(saved ? saved === "dark" : matchMedia("(prefers-color-scheme:dark)").matches); }, []);
  const flip = () => { localStorage.setItem("cx-look", dark ? "light" : "dark"); setDark(!dark); };
  return (
    <div className={`cx ${fonts}${dark ? " dark" : ""}`}>
      <header className="cx-head">
        <a className="cx-brand" href="/new" aria-label="Cruxion home"><Wordmark /></a>
        <nav className="cx-nav" aria-label="Main"><a href={START}>Courses</a><a href={COLLEGES}>Colleges</a><a href={PRICING}>Pricing</a></nav>
        <div className="cx-side"><button type="button" className="cx-pill" aria-label="Switch between light and dark" onClick={flip}><Contrast /></button><a className="cx-pill" href={SIGN_IN}>Sign in</a></div>
      </header>
      {children}
    </div>
  );
}
