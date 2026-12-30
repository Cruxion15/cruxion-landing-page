import "@/brand/tokens.css";
import "./home/home.css";
import "./home/pages.css";
import { fontVars } from "@/brand/fonts";
import { Foot } from "./home/Foot";
import { Frame } from "./home/Frame";

export default function NotFound() {
  return (
    <Frame fonts={fontVars}>
      <main className="pp"><h1>This page is not here.</h1><p className="lead">It may have moved. The home page is a good place to start again.</p><a className="btn" href="/">Go home</a></main>
      <Foot />
    </Frame>
  );
}
