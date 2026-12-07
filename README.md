# ToolNest

Production-oriented Next.js foundation for a growing collection of free browser-based utilities.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Validate with `npm run lint`, `npm run typecheck`, and `npm run build`.

Implemented routes include the homepage, all-tools directory, and six reusable category pages under `/tools/category/[slug]`. Developer, Text and SEO are active; Image, PDF and Calculators are clearly marked Coming Soon.

JSON Formatter, Word Counter and Meta Tag Generator are operational browser-side utilities. Meta Tag Generator safely escapes generated HTML, validates HTTP(S) URLs locally and provides illustrative search previews without fetching external sites. Run `npm test` for focused processor tests and `npm run qa:json` against a production server for JSON interaction checks.

The `/blog` route provides a responsive, filterable preview listing backed by typed local article data. A structured demonstration article is available at `/blog/how-to-format-and-validate-json`. All current content is unpublished and remains `noindex, nofollow` and outside the sitemap until editorial review.

The `/about` route presents ToolNest's story, purpose, principles, registry-backed category availability and privacy approach. The `/contact` route provides validated inquiry, suggestion and bug-report forms with registry-backed tool selection. Message delivery is intentionally unavailable until a real service is configured; form data is neither transmitted nor persisted.

The reusable legal layout powers the draft `/privacy-policy`, `/terms-and-conditions` and `/disclaimer` routes, including generated contents navigation and active-section tracking. All three remain `noindex, nofollow` and outside the sitemap until legal, operator and production-infrastructure review is complete.

The optional `NEXT_PUBLIC_SITE_URL` environment variable supplies a future canonical metadata base. See `docs/` for design, architecture, routes, and status.

## Deployment origin and indexing

Set these variables before building. Copy .env.example to .env.local for local
overrides, or set the variables in the build environment.

| TOOLNEST_ENV    | Origin and crawling behavior                                                                                                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| local (default) | Uses NEXT_PUBLIC_SITE_URL when configured and valid. Otherwise uses http://localhost:3000. This mode supports local development and production builds.                                                                          |
| preview         | Uses the configured preview origin. Every route sends an X-Robots-Tag noindex header, and the default HTML metadata also has noindex. Robots.txt allows crawling so the header is discoverable and omits the sitemap reference. |
| release         | Requires an approved public HTTPS NEXT_PUBLIC_SITE_URL and validates it when Next.js loads its configuration. Eligible routes can be indexed, and robots.txt advertises the sitemap.                                            |

NEXT_PUBLIC_SITE_URL accepts an origin with an optional trailing slash. Supply
the same values at build and start time. Build each deployment separately
because sitemap and page metadata are generated at build time.

Once the owner approves a real HTTPS domain, set TOOLNEST_ENV=release and
NEXT_PUBLIC_SITE_URL to that origin and run npm run build. Start the artifact
locally with npm start and verify canonicals, social metadata, JSON-LD,
robots.txt, sitemap URLs and absence of noindex on eligible routes before
publishing. Search, draft legal pages, planned tools and draft articles keep
their existing indexing restrictions.

Use a reserved test domain such as https://toolnest-verification.test in
preview mode for propagation tests. Release validation rejects reserved
domains, loopback hosts, IP literals and malformed origins.

Run the Phase 3 route and accessibility matrix with
node scripts/phase3-qa.mjs against a running build. The script uses Node's
TypeScript stripping to read the catalog, so use Node 22.18 or newer.
BASE_URL selects the local server, QA_SITE_ORIGIN selects the expected
canonical origin, and QA_PREVIEW=1 expects preview indexing protection.
Set QA_BROWSER_CHANNEL=chrome to use an installed Chrome browser.
The default evidence file is qa/phase3.json.
