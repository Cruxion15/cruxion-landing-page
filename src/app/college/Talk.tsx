"use client";
import { useState } from "react";

export function Talk() {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "failed">("idle");
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (state === "busy") return; setState("busy");
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    const ok = await fetch("/api/pilot-request", { method: "POST", headers: { "Content-Type": "application/json" }, body }).then((r) => r.ok, () => false);
    setState(ok ? "sent" : "failed");
  };
  return (
    <section className="talk" id="talk">
      <div><h2>Start with one section.</h2><p>Tell us where you teach. We will write back and set it up with you.</p></div>
      {state === "sent" ? <p className="done" role="status">Thank you. We have your details and will write to you soon.</p> : (
        <form onSubmit={send}>
          <label>Your name<input name="name" required maxLength={100} autoComplete="name" /></label>
          <label>College<input name="college" required maxLength={160} autoComplete="organization" /></label>
          <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
          <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending" : "Talk to us"}</button>
          {state === "failed" && <p className="bad" role="alert">That did not go through. Try again, or write to <a href="mailto:support@cruxion.in">support@cruxion.in</a>.</p>}
        </form>
      )}
      <p className="note">The college, students and numbers on this page are a sample.</p>
    </section>
  );
}
