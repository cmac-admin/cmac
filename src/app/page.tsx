import type { Metadata } from "next";
import Link from "next/link";
import { HomeImpactStats } from "@/components/LiveStats";

export const metadata: Metadata = {
  title: "Home",
  description:
    "CMAC is a 501(c) non-profit celebrating and funding arts education in the Comsewogue School District. Scholarships, teacher grants, concerts, and more.",
  openGraph: {
    title: "Comsewogue Music & Arts Corp.",
    description:
      "CMAC celebrates and funds arts education in the Comsewogue School District — scholarships, teacher grants, concerts, and community events.",
    url: "https://www.comsewoguemusicandarts.org",
  },
};

export default function Home() {
  const limitedSite = process.env.SITE_MODE === "coming-soon";
  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero__slideshow" aria-hidden="true">
          <div className="hero__slide hero__slide--one" />
          <div className="hero__slide hero__slide--two" />
          <div className="hero__slide hero__slide--art" />
          <div className="hero__slide hero__slide--orchestra" />
          <div className="hero__slide hero__slide--chorus" />
        </div>

        <div className="hero__meta">
          <p>Est. 2023</p>
          <span />
          <p>Suffolk Non-Profit</p>
        </div>

        <article className="hero-card">
          <header className="hero-card__header">
            <div className="hero-card__titleline" aria-label="Now playing 2026 to 2027 season">
              <span className="hero-card__label">NOW PLAYING</span>
              <time dateTime="2026-2027">2026–27</time>
              <span className="hero-card__season">SEASON</span>
            </div>
          </header>

          <div
            className="hero-card__visual"
            aria-hidden="true"
            title="Music sheet artwork"
          />
          <div className="hero-card__content">
            <h1>Help CMAC turn young talent into lifelong opportunity.</h1>
            <p>
              Through scholarships, teacher grants, and community support, we help
              students keep creating, performing, and believing in what the arts can do.
            </p>
            <p className="hero-card__footnote">
              Volunteer. Donate. Help students thrive.
              <Link href="/get-involved" className="hero-card__footnote--accent">
                {" "}SUPPORT THE SEASON.
              </Link>
            </p>
          </div>
        </article>
      </section>

      <HomeImpactStats />
      <p className="impact-stats__cta">
        <Link href="/impact-coming-soon" className="text-link">
          See our impact →
        </Link>
      </p>

      <aside className="premier-sponsor-spotlight" aria-labelledby="premier-sponsor-title">
        <div>
          <p className="premier-sponsor-spotlight__kicker">Our highest level of community support</p>
          <h2 id="premier-sponsor-title">Premier Sponsors</h2>
          <p className="premier-sponsor-spotlight__copy">
            Thank you to our first Premier Sponsor for helping Comsewogue students create, perform, and thrive.
          </p>
          <a className="premier-sponsor-spotlight__sponsor" href="https://www.longislandbesthomes.com" target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/team-perrone-realty-logo.png" alt="Team Perrone Realty" width="899" height="196" />
          </a>
          <p className="premier-sponsor-spotlight__copy">TEAM PERRONE REALTY</p>
        </div>
        {limitedSite ? (
          <a href="mailto:ComsewogueMusicandArts@gmail.com" className="premier-sponsor-spotlight__link">Contact CMAC</a>
        ) : (
          <Link href="/get-involved#premier-community-supporter" className="premier-sponsor-spotlight__link">
            Become a Premier Supporter
          </Link>
        )}
      </aside>

      <section className="home-pathways" aria-label="Ways to support CMAC">
        <div className="section-heading">
          <p className="section-kicker">Ways to support</p>
          <h2>Choose how you want to make an impact.</h2>
        </div>
        <div className="home-pathways__grid">
          <article className="home-pathway-card">
            <p className="home-pathway-card__eyebrow">Get involved</p>
            <h3>Volunteer with CMAC</h3>
            <p>Help at events, welcome families, and support the students, teachers, and programs that make the arts thrive.</p>
            <Link href="/get-involved/volunteer" className="mini-cta-link">
              Learn how
            </Link>
          </article>
          <article className="home-pathway-card">
            <p className="home-pathway-card__eyebrow">Membership</p>
            <h3>Become a CMAC Member</h3>
            <p>Join as a member and help provide year-round support for music and arts education in our community.</p>
            <Link href="/get-involved/membership" className="mini-cta-link">
              Become a member
            </Link>
          </article>
          <article className="home-pathway-card">
            <p className="home-pathway-card__eyebrow">Sponsorship</p>
            <h3>Become a Sponsor</h3>
            <p>Partner with CMAC to strengthen student programs, annual events, and creative learning opportunities.</p>
            <Link href="/sponsors" className="mini-cta-link">
              Explore sponsorship
            </Link>
          </article>
          <article className="home-pathway-card">
            <p className="home-pathway-card__eyebrow">Fundraising</p>
            <h3>Support CMAC Fundraisers</h3>
            <p>Help fund scholarships, teacher grants, and student-centered arts opportunities through CMAC events and campaigns.</p>
            <Link href="/get-involved#direct-donate" className="mini-cta-link">
              Give today
            </Link>
          </article>
        </div>
      </section>

      <section className="home-cta-banner">
        <div>
          <p className="section-kicker">Make it possible</p>
          <h2>Support the next generation of CMAC artists.</h2>
        </div>
        <div className="home-cta-banner__actions">
          <Link href="/get-involved" className="hero-card__button hero-card__button--primary">
            Join CMAC
          </Link>
          <Link href="/impact-coming-soon" className="hero-card__button hero-card__button--secondary">
            See our impact
          </Link>
        </div>
      </section>
    </main>
  );
}