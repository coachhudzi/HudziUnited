import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/site-chrome";

export const metadata: Metadata = {
  title: "Get to know us | Hudzi United",
  description:
    "Meet Hudzi United coaches and founders Stefan Hudzikiewicz and Matthew Hudzikiewicz.",
};

const founders = [
  "Stefan Hudzikiewicz",
  "Matthew Hudzikiewicz",
];

export default function GetToKnowUsPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SiteHeader interior />

      <main id="main" className="people-page">
        <section className="people-hero section-wrap" aria-labelledby="page-title">
          <p className="eyebrow eyebrow-dark">Coaches &amp; founders</p>
          <h1 id="page-title">Get to know us.</h1>
          <p>
            Hudzi United is shaped by the coaches and founders behind the teams
            we support. We&apos;ll share more about them here as profile
            information becomes available.
          </p>
        </section>

        <section className="founders section-wrap" aria-labelledby="founders-title">
          <h2 id="founders-title" className="sr-only">
            Hudzi United coaches and founders
          </h2>
          <div className="founder-grid">
            {founders.map((name, index) => (
              <article className="founder-card" key={name}>
                <span className="founder-number">0{index + 1}</span>
                <p className="founder-role">Coach &amp; Founder</p>
                <h3>{name}</h3>
                <p className="founder-note">Profile information to come later.</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
