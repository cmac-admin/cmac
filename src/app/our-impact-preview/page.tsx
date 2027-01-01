import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Impact Preview",
  description: "A preview of where CMAC impact stories will be shared.",
  robots: { index: false, follow: false },
};

const sections = [
  {
    title: "Seniors",
    overview: "Helping graduating students pursue college and creative careers.",
    intro:
      "Our senior scholarships help students take the next step in music, art, and creative careers with the encouragement of the broader CMAC community.",
    visuals: ["sunset", "violet", "forest"],
  },
  {
    title: "Grades 3–11",
    overview: "Funding summer study, lessons, camps, and art enrichment.",
    intro:
      "CMAC scholarships for younger students help keep arts education accessible and inspiring, from lessons to summer workshops and performance camps.",
    visuals: ["gold", "teal", "rose"],
  },
  {
    title: "Teacher Grants",
    overview: "Supporting innovative classroom projects that deepen learning.",
    intro:
      "Teachers bring the arts to life in the classroom, and CMAC grants help fund experiences, tools, and projects that create lasting student growth.",
    visuals: ["navy", "silver", "amber"],
  },
];

export default function OurImpactPreviewPage() {
  return (
    <main className="subpage impact-page">
      <section className="subpage-hero">
        <p className="subpage-kicker">Our Impact</p>
        <h1>Supporting creativity, confidence, and opportunity.</h1>
        <p>
          CMAC helps students and teachers do more with the arts through scholarships,
          school-based support, and meaningful classroom investment across the district.
        </p>
      </section>

      <section className="content-card">
        <h2>How CMAC Makes a Difference</h2>
        <div className="impact-overview-grid">
          {sections.map((section) => (
            <article key={section.title} className="impact-overview-item">
              <span className="impact-overview-item__value">{section.title}</span>
              <p>{section.overview}</p>
            </article>
          ))}
        </div>
        <p className="impact-note">
          Story placeholders are shown below. Real stories will be added when available.
        </p>
      </section>

      {sections.map((section) => (
        <section key={section.title} className="content-card impact-section">
          <h2>{section.title}</h2>
          <p className="impact-section__intro">{section.intro}</p>
          <div className="impact-story-grid">
            {section.visuals.map((visual) => (
              <article key={visual} className="impact-story-card">
                <div
                  className={`impact-story-card__visual impact-story-card__visual--${visual}`}
                  aria-hidden="true"
                >
                  <span>Story Coming Soon</span>
                </div>
                <div className="impact-story-card__body">
                  <p className="impact-story-card__name">Story Coming Soon</p>
                  <p className="impact-story-card__quote">
                    A story will be shared here when available.
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
