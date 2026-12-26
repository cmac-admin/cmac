import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { Merriweather, Source_Sans_3 } from "next/font/google";
import { HeaderJoinButton } from "../components/HeaderJoinButton";
import "./globals.css";
import "./sponsor-highlights.css";

const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const headingFont = Merriweather({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "700", "900"],
  display: "swap",
});

const siteUrl = "https://www.comsewoguemusicandarts.org";

export const metadata: Metadata = {
  title: {
    default: "Comsewogue Music & Arts Corp.",
    template: "%s | CMAC",
  },
  description:
    "Comsewogue Music & Arts Corp. (CMAC) is a 501(c) non-profit supporting student musicians, artists, and performers in the Comsewogue School District through scholarships, teacher grants, and community events.",
  metadataBase: new URL(siteUrl),
  icons: {
    icon: "/cmac-favicon.png?v=cmac-logo",
    shortcut: "/cmac-favicon.png?v=cmac-logo",
    apple: "/cmac-favicon.png?v=cmac-logo",
  },
  openGraph: {
    siteName: "Comsewogue Music & Arts Corp.",
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Comsewogue Music & Arts Corp.",
    description:
      "Supporting student musicians, artists, and performers in the Comsewogue School District through scholarships, teacher grants, and community events.",
    images: [
      {
        url: "/cmac-social-preview.png",
        width: 1200,
        height: 630,
        alt: "Comsewogue Music and Arts Connection logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Comsewogue Music & Arts Corp.",
    description:
      "Support student artists in the Comsewogue School District through scholarships, teacher grants, and community arts events.",
    images: ["/cmac-social-preview.png"],
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (process.env.SITE_MODE === "coming-soon") {
    return (
      <html lang="en">
        <body className={`${bodyFont.variable} ${headingFont.variable}`}>
          <a className="skip-link" href="#main-content">Skip to main content</a>
          <div className="floating-logo">
            <Image src="/cmac-logo.png" alt="CMAC logo" width={92} height={92} />
          </div>
          <header className="site-header">
            <div className="masthead">
              <div className="brand-block">
                <p className="brand-text"><span className="brand-title">COMSEWOGUE MUSIC AND ARTS CORP.</span></p>
              </div>
            </div>
            <nav className="menu-bar main-nav" aria-label="Primary">
              <a href="/about/">About</a>
              <span className="main-nav__disabled" aria-disabled="true">Get Involved</span>
              <a href="/scholarships/">Scholarships</a>
              <span className="main-nav__disabled" aria-disabled="true">Teacher Grants</span>
              <span className="main-nav__disabled" aria-disabled="true">Events</span>
              <span className="main-nav__disabled" aria-disabled="true">News</span>
              <span className="main-nav__disabled" aria-disabled="true">Sponsors</span>
            </nav>
          </header>
          <div id="main-content" tabIndex={-1}>{children}</div>
          <footer className="site-footer">
            <p className="site-footer__copyright">© Copyright Comsewogue Music and Arts. All Rights Reserved.</p>
          </footer>
        </body>
      </html>
    );
  }

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "NonprofitOrganization",
    name: "Comsewogue Music & Arts Corp.",
    alternateName: "CMAC",
    url: siteUrl,
    logo: `${siteUrl}/cmac-logo.png`,
    sameAs: [
      "https://www.facebook.com/groups/1267469880589912/",
      "https://www.instagram.com/comsewogue_music_and_arts/",
    ],
    areaServed: "Comsewogue School District, New York",
    nonprofitStatus: "Nonprofit501c3",
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Comsewogue Music & Arts Corp.",
    url: siteUrl,
    inLanguage: "en-US",
  };

  return (
    <html lang="en">
      <body className={`${bodyFont.variable} ${headingFont.variable}`}>
        <Script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="847f9c9f-5da8-4839-8558-d32676dcc213"
          data-domains="comsewoguemusicandarts.org,www.comsewoguemusicandarts.org,localhost"
        />
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <Link href="/" className="floating-logo" aria-label="CMAC Home">
          <Image
            src="/cmac-logo.png"
            alt="Comsewogue Music and Arts Connection logo"
            width={92}
            height={92}
          />
        </Link>
        <header className="site-header">
          <div className="masthead">
            <div className="brand-block">
              <p className="brand-text">
                <span className="brand-title">
                  COMSEWOGUE MUSIC AND ARTS CORP.
                </span>
              </p>
            </div>

            <div className="header-actions">
              <HeaderJoinButton />
            </div>
          </div>

          <nav className="menu-bar main-nav" aria-label="Primary">
            <Link href="/about">About</Link>
            <Link href="/get-involved">Get Involved</Link>
            <Link href="/scholarships">Scholarships</Link>
            <Link href="/teacher-grants">Teacher Grants</Link>
            <Link href="/events">Events</Link>
            <Link href="/news">News</Link>
            <Link href="/sponsors">Sponsors</Link>
          </nav>
        </header>
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <footer className="site-footer">
          <nav className="site-footer__links" aria-label="Footer">
            <Link href="/get-involved#direct-donate">Donate</Link>
            <Link href="/impact-coming-soon">Our Impact</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact CMAC</Link>
          </nav>
          <div className="site-footer__social">
            <p>Follow Us</p>
            <div className="site-footer__icons">
              <a
                href="https://www.facebook.com/groups/1267469880589912/"
                target="_blank"
                rel="noreferrer"
                aria-label="CMAC Facebook"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 4.98 3.66 9.1 8.44 9.84v-6.99H7.9v-2.85h2.54V9.89c0-2.52 1.5-3.9 3.8-3.9 1.1 0 2.24.2 2.24.2v2.48h-1.26c-1.24 0-1.62.77-1.62 1.56v1.87h2.76l-.44 2.85H13.6v6.99C18.34 21.16 22 17.04 22 12.06z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/comsewogue_music_and_arts/"
                target="_blank"
                rel="noreferrer"
                aria-label="CMAC Instagram"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.5 2h9A5.51 5.51 0 0 1 22 7.5v9a5.51 5.51 0 0 1-5.5 5.5h-9A5.51 5.51 0 0 1 2 16.5v-9A5.51 5.51 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                </svg>
              </a>
            </div>
          </div>

          <p className="site-footer__copyright">
            © Copyright Comsewogue Music and Arts. All Rights Reserved. <Link href="/privacy-policy">Privacy Policy</Link>{" | "}<Link href="/sitemap">Sitemap</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
