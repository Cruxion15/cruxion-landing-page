import { Wordmark } from "@/brand/Wordmark";
import { COLLEGES, START } from "../new/links";

const FOOT: [string, [string, string][]][] = [
  ["Cruxion", [["Start learning", START], ["For colleges", COLLEGES], ["Verify a certificate", "/verify"]]],
  ["Company", [["Team", "/team"], ["Questions", "/faq"], ["LinkedIn", "https://www.linkedin.com/company/cruxion/"]]],
];

export const Foot = () => (
  <footer className="ft">
    <div className="ft-in">
      <div><Wordmark /><p>Coding and electronics for engineering students. Made in Bengaluru.</p><div className="legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div></div>
      {FOOT.map(([t, l]) => <nav key={t} aria-label={t}><h3>{t}</h3>{l.map(([n, h]) => <a key={h} href={h}>{n}</a>)}</nav>)}
    </div>
    {/* The campus (art/footer.py). */}
    <div className="ft-pic"><picture><source media="(max-aspect-ratio:1/1)" srcSet="/room/campus-day-tall.webp" /><img src="/room/campus-day.webp" alt="" loading="lazy" width={2600} height={1040} /></picture></div>
  </footer>
);
