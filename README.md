# SpiffyTool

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

The `/about` route presents SpiffyTool's story, purpose, principles, registry-backed category availability and privacy approach. The `/contact` route provides validated inquiry, suggestion and bug-report forms with registry-backed tool selection. Message delivery is intentionally unavailable until a real service is configured; form data is neither transmitted nor persisted.

The reusable legal layout powers the draft `/privacy-policy`, `/terms-and-conditions` and `/disclaimer` routes, including generated contents navigation and active-section tracking. All three remain `noindex, nofollow` and outside the sitemap until legal, operator and production-infrastructure review is complete.

## Static build and deployment origin

Run `npm run build` to export the site into `out/`. Run `npm start` to serve
that directory on loopback with the custom 404 page. Set `PORT` for a different
local port. Cloudflare Pages applies the generated `_headers` file during deployment.

Local mode defaults to `http://localhost:3000`. Preview and release builds
require `NEXT_PUBLIC_SITE_URL=https://spiffytool.com`, the assigned bare Pages
project hostname in `TOOLNEST_PAGES_HOSTNAME`, and the public contact endpoint
and Turnstile site key. Set `TOOLNEST_ENV` explicitly in each Pages environment.

Preview HTML carries noindex and its robots.txt allows crawling without
advertising a sitemap. The generated Pages rules apply noindex to the project
root and its preview hostnames in both build modes. Release HTML keeps the
existing route-level indexing directives and advertises the apex sitemap.

Run the Phase 3 route and accessibility matrix with
node scripts/phase3-qa.mjs against a running build. The script uses Node's
TypeScript stripping to read the catalog, so use Node 22.18 or newer.
BASE_URL selects the server and QA_SITE_ORIGIN selects the expected canonical
origin. Use QA_PREVIEW=1 against Pages to check preview response headers.
Set QA_BROWSER_CHANNEL=chrome to use an installed Chrome browser.
The default evidence file is qa/phase3.json.
