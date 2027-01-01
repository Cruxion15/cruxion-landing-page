import type { Metadata } from "next";
import "@/brand/tokens.css";
import "../home/home.css";
import "../home/pages.css";
import { Facets } from "@/brand/Facets";
import { fontVars } from "@/brand/fonts";
import { Foot } from "../home/Foot";
import { Frame } from "../home/Frame";

export const metadata: Metadata = { title: "Team | Cruxion", description: "Meet the people who build Cruxion in Bengaluru, for engineering students.", alternates: { canonical: "https://cruxion.in/team" } };

const TEAM = [
  { id: "harsha", name: "Harsha B R", role: "Founder", link: "https://www.linkedin.com/in/brharsha/", wall: ["#F7D9A8", "#F9E0B8", "#F5D298", "#FBE7C8"] },
  { id: "sujan", name: "Sujan Suresh", role: "Electronics and Communications Head", link: "https://www.linkedin.com/in/sujan-suresh-612165257", wall: ["#A9BBF2", "#B6C5F6", "#9FB2EE", "#C2CFF9"] },
  { id: "visalakshi", name: "Visalakshi P L", role: "Campus Head, CSE and allied branches", link: "https://www.linkedin.com/in/pl-visalakshi-profile", wall: ["#E9BFD3", "#EFCBDB", "#E4B3CA", "#F3D7E3"] },
  { id: "haswanth", name: "Haswanth M", role: "Curriculum Integration Lead, EC", link: "https://www.linkedin.com/in/haswanth-m-271252259", wall: ["#C7B9EE", "#D1C5F2", "#BDADE9", "#DBD1F6"] },
];

export default function Page() {
  return (
    <Frame fonts={fontVars}>
      <main className="pp">
        <h1>The people behind Crux.</h1>
        <p className="lead">We build Cruxion in Bengaluru, for engineering students.</p>
        <ul className="team">
          {TEAM.map((t, i) => (
            <li key={t.id}>
              <div className="ph">
                <Facets w={400} h={440} nx={4} ny={4} seed={7 + i * 31} fills={t.wall} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <div><img src={`/team/${t.id}.webp`} alt={t.name} width={770} height={971} /></div>
              </div>
              <h2>{t.name}</h2>
              <p>{t.role}</p>
              <a href={t.link} target="_blank" rel="noopener noreferrer" aria-label={`${t.name} on LinkedIn`}>LinkedIn</a>
            </li>
          ))}
        </ul>
        <section className="band">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/crux27/crux-wave.svg" alt="" width={112} height={112} />
          <div><h2>Want to build Crux with us?</h2><p>See what is open right now.</p></div>
          <a className="btn" href="/careers">Open roles</a>
        </section>
      </main>
      <Foot />
    </Frame>
  );
}
