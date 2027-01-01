import type { Metadata } from "next";
import "@/brand/tokens.css";
import "./new.css";
import { Facets, LIGHT_WALL } from "@/brand/Facets";
import { fontVars } from "@/brand/fonts";
import { COLLEGES, START } from "./links";
import { Shell } from "./Shell";
import { Stage } from "./Stage";

export const metadata: Metadata = { title: "Cruxion: learn to code by doing it", description: "Solve it with your hands first, then in code, with Crux beside you.", robots: { index: false, follow: false } };

const FOOT: [string, string][] = [["Verify a certificate", "/verify"], ["Careers", "/careers"], ["Team", "/team"], ["FAQ", "/faq"], ["Privacy", "/privacy"], ["Terms", "/terms"]];

export default function Page() {
  return (
    <Shell fonts={fontVars}>
      <main>
        <Stage />
        <section className="cx-end">
          <Facets w={1440} h={520} nx={9} ny={4} seed={7} fills={LIGHT_WALL} />
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/crux27/crux-cheer.svg" alt="Crux cheering" width={180} height={180} loading="lazy" />
            <div><h2>That was a lesson.</h2><p>Your hands first, then the code, with Crux beside you. A laptop or a phone is enough.</p><div className="cx-cta"><a className="btn" href={START}>Start free</a><a className="btn line" href={COLLEGES}>For colleges</a></div></div>
          </div>
        </section>
      </main>
      <footer className="cx-foot"><nav aria-label="More">{FOOT.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav><span>Cruxion · Made in Bengaluru</span></footer>
    </Shell>
  );
}
