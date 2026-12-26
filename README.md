A minimal Next.js app.

Run the development server with `npm run dev`.

The site is deployed at the root of `https://www.comsewoguemusicandarts.org/`.
Keep Next.js `basePath` unset and use root-relative links and public asset URLs
(for example, `/about/` and `/cmac-logo.png`), without the old `/cmac/` prefix.

The Pages workflow can publish a temporary holding page while the complete site
remains available in the local development server. `SITE_MODE: coming-soon` in
`.github/workflows/nextjs.yml` publishes the holding page, About, Scholarships,
and Events pages, and Premier Sponsor recognition, with their required assets.
The limited menu enables About, Scholarships, and Events. Preview the holding page locally at
`/coming-soon/index.html`. Once approved,
change `SITE_MODE` to `full` and deploy to publish the normal Next.js export.
The holding deployment does not provide private online access to the full site.

The snapshot calendar prefers district dates and times, retaining CMAC table details
and curated-only events. A single district occurrence replaces the old date of a
matching single curated event; repeated titles retain their separate performances.
Run the merge regression tests with `node --test scripts/snapshot-events.test.mjs`
(Node.js 22.18+).

Site data is configured through environment variables so the website can read order links and live metrics from a single Google Sheet without code changes:

- `NEXT_PUBLIC_CMAC_SITE_DATA_SHEET_ID`
- `NEXT_PUBLIC_CMAC_ORDER_SHEET_GID`
- `NEXT_PUBLIC_CMAC_METRICS_SHEET_GID`
Copy `.env.example` to `.env.local` and update the values to match the CMAC spreadsheet setup.

The order sheet may include `flowers_group_2_url` for a second flower-order
button. If that field is absent or empty for a school with a built-in second
group, the built-in link is retained.

The Snapshot flower-order summary uses Google Identity Services and the Sheets
API directly in the browser. Enable the Google Sheets API for the configured
OAuth web client, authorize the site's JavaScript origin, and allow the signed-in
account on the OAuth consent screen when the app is in testing mode. That account
must be able to view all five response sheets. Google requests read-only access
to the account's accessible spreadsheets; the page reads headers and only the
timestamp, order, quantity, and candy response columns. Customer details and raw responses
are not displayed or saved. Never put a client secret in the static site.

Each successful check saves aggregate counts for that date in browser local
storage and replaces any earlier check on the same day. History is specific to
that browser and device, and does not exist for dates that were not checked.
Blank quantities are counted as one; missing required quantities and ambiguous
free-text responses are flagged for review in the original private sheet. Check
these warnings before purchasing: flagged totals may be inaccurate.
