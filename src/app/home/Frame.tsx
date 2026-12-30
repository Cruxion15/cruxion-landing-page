import { Menu } from "@/brand/icons";
import { Wordmark } from "@/brand/Wordmark";
import { COLLEGES, PRICING, SIGN_IN, START } from "../new/links";

const NAV: [string, string][] = [["Learn", START], ["Colleges", COLLEGES], ["Pricing", PRICING]];

export function Frame({ fonts, children }: { fonts: string; children: React.ReactNode }) {
  return (
    <div className={`cx ${fonts}`}>
      <header className="hd">
        <a href="/home" className="hd-b" aria-label="Cruxion home"><Wordmark /></a>
        <nav aria-label="Main">{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
        <div className="hd-s">
          <a className="btn line in" href={SIGN_IN}>Sign in</a>
          <a className="btn" href={START}>Start free</a>
          <details><summary className="ic" aria-label="Menu"><Menu /></summary><div>{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}<a href={SIGN_IN}>Sign in</a></div></details>
        </div>
      </header>
      {children}
    </div>
  );
}
