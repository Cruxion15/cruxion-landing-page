import type { Metadata } from "next";
import "@/brand/tokens.css";
import "./home.css";
import { fontVars } from "@/brand/fonts";
import { Foot } from "./Foot";
import { Frame } from "./Frame";
import { Journey } from "./Journey";

export const metadata: Metadata = { title: "Cruxion: the placement buddy who knows you", description: "Crux remembers what you can solve and where you slip, then gives you the right next step. Coding and electronics for engineering students.", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Frame fonts={fontVars}>
      <main><Journey /></main>
      <Foot />
    </Frame>
  );
}
