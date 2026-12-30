import type { Metadata } from "next";
import "@/brand/tokens.css";
import "../home/home.css";
import "../home/pages.css";
import { fontVars } from "@/brand/fonts";
import { Foot } from "../home/Foot";
import { Frame } from "../home/Frame";
import { Code } from "./Code";

export const metadata: Metadata = { title: "Verify a certificate | Cruxion", description: "Enter the code printed on a Cruxion certificate to see what the holder showed they can do, and when.", alternates: { canonical: "https://cruxion.in/verify" } };

export default function Page() {
  return (
    <Frame fonts={fontVars}>
      <main className="pp vf">
        <div><h1>Check a certificate.</h1><p className="lead">Enter the code printed on a Cruxion certificate. You will see what the holder showed they can do, and when.</p></div>
        <Code />
      </main>
      <Foot />
    </Frame>
  );
}
