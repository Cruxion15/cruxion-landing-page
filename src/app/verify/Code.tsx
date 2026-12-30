"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Certificates say "visit cruxion.in/verify", so this page must always exist. /verify/<code> redirects to the app, where the record lives. */
export function Code() {
  const router = useRouter(), [code, setCode] = useState(""), [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().replace(/^.*\/verify\//, "").replace(/\s+/g, ""); // people paste whole links, or type spaces. The code itself is case sensitive.
    if (clean) router.push(`/verify/${encodeURIComponent(clean)}`); else setError("Enter the code printed on the certificate.");
  };
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="code">Certificate code</label>
      <input id="code" value={code} onChange={(e) => { setCode(e.target.value); setError(""); }} placeholder="CRX-ENG-2026-XXXXXXXX" autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!error} aria-describedby="code-note" />
      <p id="code-note" role={error ? "alert" : undefined} className={error ? "bad" : ""}>{error || "You can paste the whole link too. Capital and small letters matter."}</p>
      <button type="submit" className="btn">Check it</button>
    </form>
  );
}
