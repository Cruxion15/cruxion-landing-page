import type { Metadata } from "next";
import "@/brand/tokens.css";
import "../home/home.css";
import "../home/pages.css";
import { fontVars } from "@/brand/fonts";
import { Foot } from "../home/Foot";
import { Frame } from "../home/Frame";

export const metadata: Metadata = {
  title: "Cruxion Privacy Policy",
  description: "Cruxion privacy policy. How we collect, use, and protect your data.",
};

export default function Page() {
  return (
    <Frame fonts={fontVars}>
      <main className="pp slim doc">
        <h1>Privacy Policy</h1>
        <p className="lead">Last updated: March 2026</p>
        <section>
          <h2>1. Information We Collect</h2>
          <p>
            We collect information you provide directly when you use the Cruxion
            platform, including:
          </p>
          <ul>
            <li>
              <strong>Account information:</strong> Name,
              email address, college name, department, and role (faculty or student).
            </li>
            <li>
              <strong>Academic data:</strong> Code
              submissions, Understanding Verification responses, scores, and
              progress data generated through platform use.
            </li>
            <li>
              <strong>Usage data:</strong> Browser type,
              device information, IP address, pages visited, and interaction
              timestamps collected automatically.
            </li>
            <li>
              <strong>Communication data:</strong> Messages
              sent through the pilot request form or support channels.
            </li>
          </ul>
        </section>

        <section>
          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To provide, maintain, and improve the Cruxion platform.</li>
            <li>
              To generate Understanding Scores and analytics for faculty and
              institutional dashboards.
            </li>
            <li>To detect plagiarism through AST-based structural analysis.</li>
            <li>To communicate about your account, pilot programme, or support requests.</li>
            <li>To comply with legal obligations.</li>
          </ul>
        </section>

        <section>
          <h2>3. Data Sharing</h2>
          <p>
            We do not sell your personal data. We share information only in the
            following circumstances:
          </p>
          <ul>
            <li>
              <strong>With your institution:</strong> Faculty
              and HODs can access student performance data (scores, heatmaps,
              at-risk alerts) within their own sections and departments.
            </li>
            <li>
              <strong>Service providers:</strong> We use
              third-party infrastructure providers (hosting, analytics) who
              process data on our behalf under strict contractual obligations.
            </li>
            <li>
              <strong>Legal requirements:</strong> When
              required by law, regulation, or valid legal process.
            </li>
          </ul>
        </section>

        <section>
          <h2>4. Data Security</h2>
          <p>
            We implement industry-standard security measures including encrypted
            data transmission (TLS 1.3), encrypted storage at rest, access
            controls, and regular security audits. Student code submissions and
            Understanding Verification responses are stored securely and
            accessible only to authorised faculty and platform administrators.
          </p>
        </section>

        <section>
          <h2>5. Data Retention</h2>
          <p>
            We retain account and academic data for the duration of the
            institution&apos;s engagement with Cruxion, plus one academic year
            after termination. Usage logs are retained for 12 months. You may
            request deletion of your personal data at any time by contacting us.
          </p>
        </section>

        <section>
          <h2>6. Student Data Protection</h2>
          <p>
            We recognise the sensitivity of student academic data. Student code
            submissions and Understanding Verification responses are never used
            to train machine learning models. Student data is never shared with
            other institutions or third parties for marketing purposes.
          </p>
        </section>

        <section>
          <h2>7. Your Rights</h2>
          <ul>
            <li>Access, correct, or delete your personal data.</li>
            <li>Export your data in a machine-readable format.</li>
            <li>Object to or restrict certain processing activities.</li>
            <li>Withdraw consent where processing is based on consent.</li>
          </ul>
          <p>
            To exercise any of these rights, contact us at{" "}
            <a href="mailto:support@cruxion.in">support@cruxion.in</a>.
          </p>
        </section>

        <section>
          <h2>8. Cookies</h2>
          <p>
            We use essential cookies required for platform functionality
            (authentication, session management). We do not use advertising or
            third-party tracking cookies. Analytics cookies are used only in
            aggregate to improve the platform experience.
          </p>
        </section>

        <section>
          <h2>9. Changes to This Policy</h2>
          <p>
            We may update this privacy policy from time to time. We will notify
            registered users of material changes via email or in-platform
            notification at least 30 days before they take effect.
          </p>
        </section>

        <section>
          <h2>10. Contact</h2>
          <p>
            For privacy-related questions or concerns, contact us at{" "}
            <a href="mailto:support@cruxion.in">support@cruxion.in</a>.
          </p>
          <p>
            Cruxion
            <br />
            Bengaluru, Karnataka, India
          </p>
        </section>
      </main>
      <Foot />
    </Frame>
  );
}
