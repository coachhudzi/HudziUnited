function ClubMark({ small = false }: { small?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={small ? "club-mark club-mark--small" : "club-mark"}
      viewBox="0 0 100 112"
      fill="none"
    >
      <path
        d="M50 4 91 19v31c0 26-15 45-41 58C24 95 9 76 9 50V19L50 4Z"
        fill="#DA291C"
        stroke="#FBE122"
        strokeWidth="4"
      />
      <path d="M18 25 50 13l32 12v8H18v-8Z" fill="#FBE122" />
      <path d="M19 41h62v8H19z" fill="#fff" fillOpacity=".13" />
      <text
        x="50"
        y="78"
        textAnchor="middle"
        fill="white"
        fontFamily="Arial, sans-serif"
        fontSize="30"
        fontWeight="800"
        letterSpacing="-2"
      >
        HU
      </text>
      <circle cx="50" cy="93" r="3" fill="#FBE122" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path
        d="M4.167 10h11.666m0 0L10 4.167M15.833 10 10 15.833"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
  const year = new Date().getFullYear();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <a className="brand-lockup" href="#home" aria-label="Hudzi United home">
          <ClubMark small />
          <span>
            <strong>HUDZI</strong>
            <span className="brand-subtitle">UNITED</span>
          </span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#about">Our club</a>
          <a href="#updates">What&apos;s coming</a>
          <a className="nav-contact" href="#contact">
            Get in touch <ArrowIcon />
          </a>
        </nav>
      </header>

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
              <p className="hero-subheadline">Official Website Launching Soon</p>
              <p className="hero-intro">
                Hudzi United is bringing players and community together.
                Our official home on the web is almost here.
              </p>
              <div className="hero-actions">
                <a className="button button-gold" href="#updates">
                  The club is coming <ArrowIcon />
                </a>
                <a className="text-link" href="#about">
                  Get to know us <span aria-hidden="true">↓</span>
                </a>
              </div>
              <div className="launch-note">
                <span className="launch-dot" />
                <span>Official website launching soon</span>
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
              Hudzi United is a new soccer club in Marlborough, Massachusetts,
              built on the belief that football can bring out the best in all of
              us. We&apos;re creating a place where young players can develop,
              teammates can grow together, and our community can take pride in
              something shared.
            </p>
            <p className="about-emphasis">
              A club with ambition. A community at its heart.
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

        <section className="updates" id="updates" aria-labelledby="updates-title">
          <div className="updates-inner">
            <div className="updates-mark"><ClubMark small /></div>
            <div className="updates-copy">
              <p className="eyebrow">The work is underway</p>
              <h2 id="updates-title">We&apos;re building<br />our home online.</h2>
              <p>
                The full Hudzi United website is in development. Soon, you&apos;ll
                find everything you need to be part of the club.
              </p>
            </div>
            <div className="coming-list" aria-label="Coming soon">
              <div><span>01</span> Schedules &amp; fixtures <b>Coming soon</b></div>
              <div><span>02</span> Teams &amp; player info <b>Coming soon</b></div>
              <div><span>03</span> Club news &amp; updates <b>Coming soon</b></div>
              <div><span>04</span> Registration tools <b>Coming soon</b></div>
            </div>
          </div>
        </section>

        <section className="contact section-wrap" id="contact" aria-labelledby="contact-title">
          <div className="contact-heading">
            <p className="eyebrow eyebrow-dark">Stay connected</p>
            <h2 id="contact-title">Be part of<br />what&apos;s next.</h2>
          </div>
          <div className="contact-details">
            <p>Want to learn more or get involved? We&apos;d love to hear from you.</p>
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

      <footer className="site-footer">
        <a className="footer-brand" href="#home">
          <ClubMark small />
          <span>HUDZI <b>UNITED</b></span>
        </a>
        <p>Growing together. Playing as one.</p>
        <span className="copyright">© {year} Hudzi United. All rights reserved.</span>
      </footer>
    </>
  );
}
