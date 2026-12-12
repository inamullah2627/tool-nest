# SpiffyTool

SpiffyTool is a collection of free browser-based utilities built with Next.js.

## Local development

```bash
npm ci
npm run dev
```

Use Node.js 26.14.0, as pinned in `.node-version`, and open
`http://localhost:3000`. Run `npm run lint` and `npm run typecheck`, then run
`npm test` with `TOOLNEST_ENV=local` and
`NEXT_PUBLIC_SITE_URL=http://localhost:3000`.

The tools directory lists 13 operational browser-based tools across six active
categories under `/tools/category/[slug]`: Developer, Text, SEO, Image, PDF and
Calculators. Planned tools have no individual public pages.

The filterable `/blog` listing links to five published articles. The production
sitemap contains 29 URLs covering the homepage, About, Contact, Tools and Blog listings, all six
active categories, all 13 operational tools and all five published articles.
Search, legal drafts, error pages and planned or unpublished content are excluded.

The `/about` route describes SpiffyTool and its registry-backed category
availability. When configured, the contact form uses Turnstile and submits
through a separate Cloudflare Worker for email delivery. Favorites are stored
in the browser. Recent-tool history is optional and off by default.

The reusable legal layout powers the draft `/privacy-policy`, `/terms-and-conditions` and `/disclaimer` routes, including generated contents navigation and active-section tracking. All three remain `noindex, nofollow` and outside the sitemap until legal, operator and production-infrastructure review is complete.

## Static build and deployment origin

Run `npm run build` to export the site into `out/`. Run `npm start` to serve
that directory on loopback with the custom 404 page. Set `PORT` for a different
local port. On Cloudflare Pages, use `npm run build`, publish `out`, and set
`NODE_VERSION=26.14.0`. Pages applies the generated `_headers` file, including
the baseline CSP for frame ancestors, objects, and base URLs.

Local mode defaults to `http://localhost:3000`. Preview and release builds
require `NEXT_PUBLIC_SITE_URL=https://spiffytool.com`,
`TOOLNEST_PAGES_HOSTNAME=spiffytool.pages.dev`,
`NEXT_PUBLIC_CONTACT_API_URL=https://spiffytool-contact.inamassar26.workers.dev/api/contact`,
and the configured public `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
Keep Worker secrets in Cloudflare. See the [contact setup](docs/CONTACT_FORM_IMPLEMENTATION.md#6-environment-variables)
and [security header documentation](docs/SECURITY_HEADER_COMPATIBILITY.md).

Set `TOOLNEST_ENV=preview` during controlled deployment verification and
switch to `TOOLNEST_ENV=release` at the approved indexing cutover.
Both emit apex canonicals for eligible pages. Preview HTML
carries noindex and robots.txt allows crawling without advertising a sitemap.
Both modes emit host-specific noindex headers for the Pages project root and
deployment aliases. Release HTML is indexable on the apex for the 29 eligible
pages, and release robots.txt advertises the apex sitemap. Search, legal drafts
and error documents keep their route-specific noindex directives.

Run the Phase 3 route and accessibility matrix with
`node scripts/phase3-qa.mjs` against a running build using the pinned Node version.
BASE_URL selects the server and QA_SITE_ORIGIN selects the expected canonical
origin. Use QA_PREVIEW=1 against Pages to check preview response headers.
Set QA_BROWSER_CHANNEL=chrome to use an installed Chrome browser.
The default evidence file is qa/phase3.json.
