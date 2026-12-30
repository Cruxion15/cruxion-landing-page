import { Menu } from "@/brand/icons";
import { Wordmark } from "@/brand/Wordmark";
import { COLLEGES, SIGN_IN, START } from "../new/links";

const NAV: [string, string][] = [["Learn", START], ["Colleges", COLLEGES]];

/** `nav` and `act` let another page change the links; the first link stays in view on phones. */
export function Frame({ fonts, nav, act = ["Start free", START], children }: { fonts: string; nav?: [string, string][]; act?: [string, string]; children: React.ReactNode }) {
  const links = nav ?? NAV;
  return (
    <div className={`cx ${fonts}`}>
      <header className="hd">
        <a href="/home" className="hd-b" aria-label="Cruxion home"><Wordmark /></a>
        <nav aria-label="Main">{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
        <div className="hd-s">
          <a className="btn line in" href={SIGN_IN}>Sign in</a>
          {nav && <a className="btn line way" href={nav[0][1]}>{nav[0][0]}</a>}
          <a className={`btn${nav ? " in" : ""}`} href={act[1]}>{act[0]}</a>
          <details><summary className="ic" aria-label="Menu"><Menu /></summary><div>{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}<a href={SIGN_IN}>Sign in</a></div></details>
        </div>
      </header>
      {children}
    </div>
  );
}
