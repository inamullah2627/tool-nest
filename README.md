# SpiffyTool

Production-oriented Next.js foundation for a growing collection of free browser-based utilities.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Validate with `npm run lint`, `npm run typecheck`, and `npm run build`.

The tools directory lists 13 operational browser-based tools across six active
categories under `/tools/category/[slug]`: Developer, Text, SEO, Image, PDF and
Calculators. Planned tools have no individual public pages.

The filterable `/blog` listing links to five published articles. The production
sitemap includes the homepage, About, Contact, Tools and Blog listings, all six
active categories, all 13 operational tools and all five published articles.
Search, legal drafts, error pages and planned or unpublished content are excluded.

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

Set `TOOLNEST_ENV=preview` for previews and `TOOLNEST_ENV=release` for the
production build. Both emit apex canonicals for eligible pages. Preview HTML
carries noindex and robots.txt allows crawling without advertising a sitemap.
Both modes emit host-specific noindex headers for the Pages project root and
deployment aliases. Release HTML is indexable on the apex for the 29 eligible
pages, and release robots.txt advertises the apex sitemap. Search, legal drafts
and error documents keep their route-specific noindex directives.

Run the Phase 3 route and accessibility matrix with
node scripts/phase3-qa.mjs against a running build. The script uses Node's
TypeScript stripping to read the catalog, so use Node 22.18 or newer.
BASE_URL selects the server and QA_SITE_ORIGIN selects the expected canonical
origin. Use QA_PREVIEW=1 against Pages to check preview response headers.
Set QA_BROWSER_CHANNEL=chrome to use an installed Chrome browser.
The default evidence file is qa/phase3.json.
