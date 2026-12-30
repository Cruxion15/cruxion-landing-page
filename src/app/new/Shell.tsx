import { Wordmark } from "@/brand/Wordmark";
import { COLLEGES, PRICING, SIGN_IN, START } from "./links";

export function Shell({ fonts, children }: { fonts: string; children: React.ReactNode }) {
  return (
    <div className={`cx ${fonts}`}>
      <header className="cx-head">
        <a className="cx-brand" href="/new" aria-label="Cruxion home"><Wordmark /></a>
        <nav className="cx-nav" aria-label="Main"><a href={START}>Learn</a><a href={COLLEGES}>Colleges</a><a href={PRICING}>Pricing</a></nav>
        <div className="cx-side"><a className="cx-pill" href={SIGN_IN}>Sign in</a></div>
      </header>
      {children}
    </div>
  );
}
