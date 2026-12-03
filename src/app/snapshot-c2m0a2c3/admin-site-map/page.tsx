import { SITE_PAGE_GROUPS } from "@/lib/site-pages";

export default function AdminSiteMapPage() {
  return (
    <main className="subpage">
      <section className="subpage-hero">
        <p className="subpage-kicker">Website Directory</p>
        <h1>Admin Site Map</h1>
        <p><a href="/snapshot-c2m0a2c3/">Back to Snapshot</a></p>
      </section>

      <section className="content-card draft-page-panel">
        <div className="draft-page-panel__header">
          <h2>All Website Pages</h2>
        </div>
        <p className="muted-copy">
          Every page on the site, grouped by category. <strong>Main menu</strong> and{" "}
          <strong>Footer</strong> pages are in the site navigation, <strong>Linked</strong> pages are
          reachable from another page, and <strong>Hidden</strong> pages are kept off the public site
          until they are finished.
        </p>
        {SITE_PAGE_GROUPS.map((group) => (
          <div key={group.category} className="site-page-group">
            <h3 className="site-page-group__title">{group.category}</h3>
            <div className="draft-page-list" aria-label={`${group.category} pages`}>
              {group.pages.map((page) => (
                <a
                  key={page.path}
                  className={`draft-page-item${page.status === "Hidden" ? " draft-page-item--hidden" : ""}`}
                  href={page.path === "/" ? "/" : `${page.path}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="draft-page-item__label">{page.label}</span>
                  <span className="draft-page-item__meta">{page.description}</span>
                  <span className={`site-page-status site-page-status--${page.status.toLowerCase().replace(" ", "-")}`}>
                    {page.status}
                  </span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
