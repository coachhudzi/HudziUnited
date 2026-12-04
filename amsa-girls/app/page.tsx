const highlights = [
  "Program information",
  "Team updates",
  "Schedules and events",
  "Ways to get involved",
];

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="AMSA Girls home">
          <span className="brand-mark" aria-hidden="true">HU</span>
          <span className="brand-name">
            HUDZI UNITED
            <span>AMSA GIRLS</span>
          </span>
        </a>
        <span className="header-note">MARLBOROUGH, MASSACHUSETTS</span>
      </header>

      <main id="main">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-content">
            <p className="eyebrow"><span /> A new home is taking shape</p>
            <h1 id="hero-title">
              AMSA
              <br />
              <span>Girls.</span>
            </h1>
            <p className="hero-subtitle">A Hudzi United community.</p>
            <p className="hero-description">
              We&apos;re putting together a dedicated home for AMSA Girls.
              Check back soon for updates and more information.
            </p>
            <a className="button" href="#updates">
              What&apos;s coming <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-graphic" aria-hidden="true">
            <div className="graphic-ring ring-outer" />
            <div className="graphic-ring ring-inner" />
            <div className="graphic-disc">
              <span>AMSA</span>
              <strong>GIRLS</strong>
              <i />
            </div>
            <span className="graphic-caption">ONE CLUB · ONE COMMUNITY</span>
          </div>
          <div className="hero-footer">
            <span>HUDZI UNITED</span>
            <span className="footer-line" />
            <span>COMING SOON</span>
          </div>
        </section>

        <section className="updates" id="updates" aria-labelledby="updates-title">
          <div className="updates-intro">
            <p className="eyebrow eyebrow-dark">More to come</p>
            <h2 id="updates-title">
              This is just
              <br />
              <span>the beginning.</span>
            </h2>
            <p>
              This page is a first step. We&apos;ll share confirmed program
              information here as the AMSA Girls site takes shape.
            </p>
          </div>
          <ul className="updates-list">
            {highlights.map((highlight, index) => (
              <li key={highlight}>
                <span className="list-number">0{index + 1}</span>
                <span>{highlight}</span>
                <span className="list-status">COMING SOON</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="closing" aria-label="Hudzi United">
          <p>Building the next chapter together.</p>
          <span>HUDZI UNITED <i /> AMSA GIRLS</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#home">HUDZI UNITED <b>· AMSA GIRLS</b></a>
        <span>© {year} Hudzi United. All rights reserved.</span>
      </footer>
    </>
  );
}
