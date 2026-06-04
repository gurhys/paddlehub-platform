export default function Home() {
  return (
    <>
      {/* Nav */}
      <nav className="site-nav" aria-label="Main navigation">
        <span className="site-nav-brand">PaddleHub</span>
        <div className="site-nav-links">
          <a href="#">Home</a>
          <a href="#">Members</a>
          <a href="#">Clubs</a>
          <a href="#">Events</a>
          <a href="#">Results</a>
          <a href="#">About</a>
        </div>
      </nav>

      {/* Hero */}
      <div className="paddlehub-hero" aria-label="PaddleHub hero">
        <div className="paddlehub-hero-copy">
          <span className="paddlehub-hero-kicker">Canoeing Ireland</span>
          <h1 className="paddlehub-hero-title">PaddleHub</h1>
          <p className="paddlehub-hero-sub">
            Sports socials &amp; event management for Irish paddlers
          </p>
        </div>
      </div>

      {/* Dev Banner */}
      <div className="dev-banner" role="status">
        <span className="dev-banner-badge">In Development</span>
        <p>
          PaddleHub is currently in the ideation and design phase. The platform
          will launch for Canoeing Ireland members, clubs, and event organisers.
        </p>
      </div>

      <main className="page-shell">
        {/* Platform Overview */}
        <section className="features-section" aria-labelledby="platform-heading">
          <h2 className="features-heading" id="platform-heading">
            The Platform
          </h2>
          <p className="features-sub">
            PaddleHub will be the central digital home for the Irish canoeing
            community — connecting athletes, clubs, and events in one place.
          </p>

          <div className="features-grid">
            {/* Members */}
            <div className="feature-card">
              <div className="feature-card-icon" aria-hidden="true">◎</div>
              <h3>Individual Members</h3>
              <p>
                Canoeing Ireland members get a personal profile showcasing their
                club, membership details, events attended, results achieved, and
                a photo gallery from competitions. Profiles can be public or kept
                private.
              </p>
              <div className="feature-card-tags">
                <span className="feature-tag">Member Profiles</span>
                <span className="feature-tag">Results History</span>
                <span className="feature-tag">Photo Gallery</span>
                <span className="feature-tag">Privacy Controls</span>
              </div>
            </div>

            {/* Clubs */}
            <div className="feature-card">
              <div className="feature-card-icon" aria-hidden="true">⬡</div>
              <h3>Clubs</h3>
              <p>
                Validated club pages covering training schedules, equipment,
                beginner to advanced programmes, and structured progression
                plans from junior through to competitive paddlers. Clubs can host
                and advertise their own events.
              </p>
              <div className="feature-card-tags">
                <span className="feature-tag">Club Profiles</span>
                <span className="feature-tag">Training Details</span>
                <span className="feature-tag">Progression Plans</span>
                <span className="feature-tag">Event Hosting</span>
              </div>
            </div>

            {/* Events */}
            <div className="feature-card">
              <div className="feature-card-icon" aria-hidden="true">◈</div>
              <h3>Events</h3>
              <p>
                Full event management for competitions, development days, and
                squad training sessions across Ireland — and international events
                Irish athletes compete in abroad. Includes online registration,
                payment, and auto-generated timetables, heats, and pools from
                signups.
              </p>
              <div className="feature-card-tags">
                <span className="feature-tag">Online Registration</span>
                <span className="feature-tag">Auto Timetables</span>
                <span className="feature-tag">Live Results</span>
                <span className="feature-tag">Event Archive</span>
              </div>
            </div>
          </div>
        </section>

        {/* About Band */}
        <div className="about-band">
          <p>
            &ldquo;One platform for every paddler — from first session to national
            podium.&rdquo;
          </p>
          <span>PaddleHub · Canoeing Ireland · Coming Soon</span>
        </div>

        {/* Vision Section */}
        <section
          className="features-section"
          aria-labelledby="vision-heading"
          style={{ paddingTop: 0 }}
        >
          <h2 className="features-heading" id="vision-heading">
            What&rsquo;s Coming
          </h2>
          <p className="features-sub">
            A full breakdown of the features planned for the PaddleHub platform.
          </p>

          <div className="features-grid">
            <div className="feature-card">
              <h3>Live Results</h3>
              <p>
                Results updated in real time throughout events. Post-event awards,
                write-ups, and summaries published directly to the platform and
                archived for future reference.
              </p>
            </div>

            <div className="feature-card">
              <h3>Registration &amp; Payments</h3>
              <p>
                Athletes register and pay for events online. Organisers get
                automatic sign-up management, and timetables, heats, and pools
                are generated directly from entries.
              </p>
            </div>

            <div className="feature-card">
              <h3>Historic Archive</h3>
              <p>
                Past events, results, and media are stored and searchable —
                building a permanent record of Irish canoeing history that every
                member can explore.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer" aria-label="Site footer">
        <div className="footer-links">
          <h3>Navigate</h3>
          <ul>
            <li><a href="#">Home</a></li>
            <li><a href="#">Members</a></li>
            <li><a href="#">Clubs</a></li>
            <li><a href="#">Events</a></li>
            <li><a href="#">Results</a></li>
            <li><a href="#">About</a></li>
          </ul>
        </div>

        <div className="footer-brand">
          <h2>PaddleHub</h2>
          <p>Canoeing Ireland&rsquo;s digital home</p>
        </div>

        <div className="footer-status">
          <h3>Status</h3>
          <p>
            Platform in development. Designed and built by{" "}
            <a
              href="https://github.com/gurhys/shauna-gurhy"
              style={{
                textDecoration: "underline",
                color: "rgba(244,249,251,0.75)",
              }}
            >
              Shauna Gurhy
            </a>
            .
          </p>
        </div>
      </footer>
    </>
  );
}
