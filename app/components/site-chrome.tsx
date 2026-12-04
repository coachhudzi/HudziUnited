import Link from "next/link";

export function ClubMark({ small = false }: { small?: boolean }) {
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

export function ArrowIcon() {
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

export function SiteHeader({ interior = false }: { interior?: boolean }) {
  return (
    <header className={`site-header${interior ? " site-header--interior" : ""}`}>
      <Link className="brand-lockup" href="/" aria-label="Hudzi United home">
        <ClubMark small />
        <span>
          <strong>HUDZI</strong>
          <span className="brand-subtitle">UNITED</span>
        </span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link href="/#teams">Teams</Link>
        <Link href="/get-to-know-us/">Get to know us</Link>
        <a
          className="nav-amsa"
          href="https://amsagirls.hudziunited.com"
        >
          AMSA Girls <ArrowIcon />
        </a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <Link className="footer-brand" href="/">
        <ClubMark small />
        <span>HUDZI <b>UNITED</b></span>
      </Link>
      <p>Growing together. Playing as one.</p>
      <span className="copyright">© {year} Hudzi United. All rights reserved.</span>
    </footer>
  );
}
