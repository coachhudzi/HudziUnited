import Link from "next/link";
import {
  ArrowIcon,
  ClubMark,
  SiteFooter,
  SiteHeader,
} from "./components/site-chrome";

const values = [
  {
    number: "01",
    title: "Youth development",
    description:
      "Creating space for young players to learn, grow, and find their game.",
  },
  {
    number: "02",
    title: "Teamwork",
    description:
      "Building confidence and character through the strength of the team.",
  },
  {
    number: "03",
    title: "Community",
    description:
      "Bringing players, families, and neighbors together through football.",
  },
  {
    number: "04",
    title: "Excellence",
    description:
      "Showing up with purpose, giving our best, and getting better together.",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SiteHeader />

      <main id="main">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div className="hero-lines" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span /> Marlborough, Massachusetts</p>
              <h1 id="hero-title">
                Hudzi
                <br />
                <span>United</span>
              </h1>
              <p className="hero-subheadline">
                Supporting the teams we coach
              </p>
              <p className="hero-intro">
                Hudzi United brings teams, players, and communities together.
                Explore the programs we coach and support, starting with AMSA
                Girls Soccer.
              </p>
              <div className="hero-actions">
                <a className="button button-gold" href="#teams">
                  Explore our teams <ArrowIcon />
                </a>
                <Link className="text-link" href="/get-to-know-us/">
                  Get to know us <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="launch-note">
                <span className="launch-dot" />
                <span>Players, coaches, and community</span>
              </div>
            </div>

            <div className="hero-art" aria-label="Hudzi United club crest">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="hero-glow" />
              <div className="crest-wrap">
                <ClubMark />
              </div>
              <div className="art-label art-label-top">EST. WITH PURPOSE</div>
              <div className="art-label art-label-bottom">ONE CLUB · ONE COMMUNITY</div>
              <div className="star star-one">✳</div>
              <div className="star star-two">✳</div>
            </div>
          </div>
          <div className="hero-bottom">
            <span>THE NEXT GENERATION OF THE GAME</span>
            <span className="hero-bottom-rule" />
            <span>HU&nbsp; / &nbsp;01</span>
          </div>
        </section>

        <section className="about section-wrap" id="about" aria-labelledby="about-title">
          <div className="section-heading">
            <p className="eyebrow eyebrow-dark">More than a game</p>
            <h2 id="about-title">
              Rooted in community.
              <br />
              <span>Built for what&apos;s next.</span>
            </h2>
          </div>
          <div className="about-copy">
            <p>
              Hudzi United exists to showcase the teams we coach and support,
              celebrate the people behind them, and keep our soccer community
              connected. We believe young players grow through teamwork,
              encouragement, and a shared love of the game.
            </p>
            <p className="about-emphasis">
              A shared home for players, coaches, and families.
            </p>
          </div>
          <div className="values-grid">
            {values.map((value) => (
              <article className="value-card" key={value.number}>
                <span className="value-number">{value.number}</span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="teams" id="teams" aria-labelledby="teams-title">
          <div className="teams-inner">
            <div className="teams-copy">
              <p className="eyebrow eyebrow-dark">Our teams</p>
              <h2 id="teams-title">
                Teams we coach
                <br />
                and support.
              </h2>
              <p>
                Get to know the programs we work with and visit their dedicated
                sites for team information and updates.
              </p>
            </div>
            <article className="team-card" aria-labelledby="amsa-team-title">
              <div className="team-card-mark" aria-hidden="true">
                <span>AMSA</span>
                <span>GIRLS</span>
              </div>
              <div className="team-card-content">
                <p className="team-label">Featured program</p>
                <h3 id="amsa-team-title">AMSA Girls Soccer</h3>
                <p>
                  Visit the AMSA Girls site for season schedules, team
                  information, rankings, and program resources.
                </p>
                <a
                  className="button button-red"
                  href="https://amsagirls.hudziunited.com"
                >
                  Visit the AMSA Girls site <ArrowIcon />
                </a>
              </div>
            </article>
            <p className="teams-note">
              Additional team details will be added as they are confirmed.
            </p>
          </div>
        </section>

        <section className="contact section-wrap" id="contact" aria-labelledby="contact-title">
          <div className="contact-heading">
            <p className="eyebrow eyebrow-dark">Stay connected</p>
            <h2 id="contact-title">Be part of<br />what&apos;s next.</h2>
          </div>
          <div className="contact-details">
            <p>
              Want to learn more about our teams or get involved? We&apos;d love
              to hear from you.
            </p>
            <a className="email-link" href="mailto:info@hudziunited.com">
              info@hudziunited.com <ArrowIcon />
            </a>
            <p className="email-note">
              Email forwarding is not set up yet. See the README for setup steps.
            </p>
            <div className="social-links" aria-label="Social media">
              <span>Follow along</span>
              <a href="https://www.facebook.com/" aria-label="Facebook (club page coming soon)">f</a>
              <a href="https://www.instagram.com/" aria-label="Instagram (club page coming soon)">ig</a>
              <a href="https://x.com/" aria-label="X (club page coming soon)">𝕏</a>
              <span className="social-note">Club pages coming soon</span>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
