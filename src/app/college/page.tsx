import type { Metadata } from "next";
import "@/brand/tokens.css";
import "../home/home.css";
import "./college.css";
import { fontVars } from "@/brand/fonts";
import { START } from "../new/links";
import { Foot } from "../home/Foot";
import { Frame } from "../home/Frame";
import { College } from "./College";
import { Talk } from "./Talk";

export const metadata: Metadata = {
  title: "Cruxion for colleges: know who is ready before the companies come",
  description: "Cruxion trains your students in coding, aptitude, SQL and electronics, tests them like a real placement drive, and shows you who still needs help while there is time.",
  alternates: { canonical: "https://cruxion.in/college" },
};

export default function Page() {
  return (
    <Frame fonts={fontVars} nav={[["For students", "/home"], ["Learn", START]]} act={["Talk to us", "#talk"]}>
      <main><College /><Talk /></main>
      <Foot />
    </Frame>
  );
}
