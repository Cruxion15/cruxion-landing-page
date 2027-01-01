import type { Metadata } from "next";
import "@/brand/tokens.css";
import "../home/home.css";
import "../home/pages.css";
import { fontVars } from "@/brand/fonts";
import { Foot } from "../home/Foot";
import { Frame } from "../home/Frame";
import { START } from "../new/links";

export const metadata: Metadata = { title: "Questions | Cruxion", description: "Short answers about Cruxion: who it is for, what you can learn, how Crux helps, and how a college begins.", alternates: { canonical: "https://cruxion.in/faq" } };

const FAQ: [string, [string, string][]][] = [
  ["For students", [
    ["Who is Cruxion for?", "Engineering students, from the first year to placements. You can start from zero."],
    ["What can I learn?", "Python, C, DSA, SQL, System Design, AI Engineering, Arduino, Basic Electrical, Aptitude and interview questions."],
    ["Is it free?", "You can start free. Some lessons need an invite."],
    ["Do I need a laptop or a kit?", "A laptop or a phone is enough. The Arduino bench runs in your browser, so you do not need a kit."],
    ["What does Crux do?", "Crux sits beside you in every lesson. Crux gives a hint when you are stuck, writes your slips in your notebook, and helps you plan your week."],
    ["How is this different from asking an AI for the answer?", "An answer is easy to copy and easy to forget. Here you work it out first. Crux helps with the next step and then checks that you understood it."],
  ]],
  ["For colleges", [
    ["What does our college get?", "Your students practise coding, aptitude, SQL and electronics, then take a test like a real placement drive. You see who is ready and who still needs help."],
    ["How do you know a student really understood?", "When the code passes, Crux asks about the lines the student wrote. Their own explanation is part of the result."],
    ["Is it more work for teachers?", "It is built to be less. Tests are checked for you, code that looks alike is marked for a teacher to review, and marks can be exported."],
    ["How do we begin?", "With one section. Tell us where you teach, and we will set it up with you."],
  ]],
];

const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.flatMap(([, l]) => l).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };

export default function Page() {
  return (
    <Frame fonts={fontVars}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="pp slim">
        <h1>Good questions.</h1>
        <p className="lead">Short answers. If yours is not here, write to <a href="mailto:support@cruxion.in">support@cruxion.in</a>.</p>
        {FAQ.map(([t, l], g) => (
          <section className="qa" key={t}>
            <h2>{t}</h2>
            <div>{l.map(([q, a], i) => <details key={q} open={!g && !i}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </section>
        ))}
        <section className="band">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/crux27/crux-laptop.svg" alt="" width={112} height={112} />
          <div><h2>The best answer is a lesson.</h2><p>Try one and see how it feels.</p></div>
          <a className="btn" href={START}>Start free</a>
        </section>
      </main>
      <Foot />
    </Frame>
  );
}
