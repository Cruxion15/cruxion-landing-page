import type { Metadata } from "next";
import "@/brand/tokens.css";
import "./home.css";
import { fontVars } from "@/brand/fonts";
import { Wordmark } from "@/brand/Wordmark";
import { COLLEGES, PRICING, START } from "../new/links";
import { Frame } from "./Frame";
import { Journey } from "./Journey";

export const metadata: Metadata = { title: "Cruxion: the placement buddy who knows you", description: "Crux remembers what you can solve and where you slip, then gives you the right next step. Coding and electronics for engineering students.", robots: { index: false, follow: false } };

const FOOT: [string, [string, string][]][] = [
  ["Learn", [["All subjects", START], ["Computer science", "/cs-track"], ["Electronics", "/ec-track"], ["Daily practice", "/cruxion-pulse"], ["Pricing", PRICING]]],
  ["Colleges", [["For colleges", COLLEGES], ["The curriculum", "/ai-native-curriculum"], ["How we verify", "/understanding-verification"], ["Verify a certificate", "/verify"]]],
  ["Company", [["Team", "/team"], ["Careers", "/careers"], ["FAQ", "/faq"], ["Glossary", "/glossary"], ["LinkedIn", "https://www.linkedin.com/company/cruxion/"]]],
];

export default function Page() {
  return (
    <Frame fonts={fontVars}>
      <main><Journey /></main>
      <footer className="ft">
        <div className="ft-in">
          <div><Wordmark /><p>Coding and electronics for engineering students. Made in Bengaluru.</p><div className="legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div></div>
          {FOOT.map(([t, l]) => <nav key={t} aria-label={t}><h3>{t}</h3>{l.map(([n, h]) => <a key={h} href={h}>{n}</a>)}</nav>)}
        </div>
        {/* The campus, morning and evening (art/footer.py). A browser only fetches the one on show. */}
        <div className="ft-pic">{["day", "night"].map((m) => <picture key={m}><source media="(max-aspect-ratio:1/1)" srcSet={`/room/campus-${m}-tall.webp`} /><img className={m[0]} src={`/room/campus-${m}.webp`} alt="" loading="lazy" width={2600} height={1040} /></picture>)}</div>
      </footer>
    </Frame>
  );
}
