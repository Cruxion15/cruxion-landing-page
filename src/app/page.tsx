import type { Metadata } from "next";
import "@/brand/tokens.css";
import "./home/home.css";
import { fontVars } from "@/brand/fonts";
import { Foot } from "./home/Foot";
import { Frame } from "./home/Frame";
import { Journey } from "./home/Journey";

export const metadata: Metadata = { title: "Cruxion: the placement buddy who knows you", description: "Crux remembers what you can solve and where you slip, then gives you the right next step. Coding and electronics for engineering students.", alternates: { canonical: "https://cruxion.in" } };

export default function Page() {
  return (
    <Frame fonts={fontVars}>
      <main><Journey /></main>
      <Foot />
    </Frame>
  );
}
