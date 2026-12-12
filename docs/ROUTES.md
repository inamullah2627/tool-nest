# Routes

Implemented: `/`, `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/tools`, `/blog`, `/search`, and the shared `/tools/category/[slug]` template.

The App Router `not-found.tsx` convention provides the custom recovery
experience. Cloudflare Pages uses the root `404.html` to serve a genuine HTTP
404 for unknown paths. The recovery UI replaces the visible address with
`/404` after hydration. The build drops the redundant `_not-found.html` copy
and retains Next.js navigation payloads. Pages can serve the required root
fallback as an HTTP 200 document on direct `/404` requests and can normalize
`/404.html` or trailing-slash variants. Pages static redirects do not support
404 rewrites. The custom document stays noindex and outside the sitemap.
Verify these status codes and URL variants on the deployed preview.
[Cloudflare Pages serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/) ? [Supported redirects](https://developers.cloudflare.com/pages/configuration/redirects/)

The reusable individual-tool route `/tools/[slug]` is established. `/tools/json-formatter`, `/tools/html-formatter`, `/tools/css-minifier`, `/tools/word-counter`, `/tools/case-converter`, `/tools/remove-duplicate-lines`, `/tools/text-cleaner`, `/tools/meta-tag-generator`, `/tools/url-slug-generator`, `/tools/open-graph-generator`, `/tools/date-difference-calculator`, `/tools/image-compressor` and `/tools/pdf-merger` are operational tool pages.

Active indexed category routes: `/tools/category/developer`, `/tools/category/text`, `/tools/category/seo`, `/tools/category/image`, `/tools/category/pdf`, and `/tools/category/calculators`.

The `/blog` listing and five articles are published and eligible for
production indexing:

- `/blog/how-many-pages-is-1000-words`
- `/blog/how-to-create-robots-txt-file`
- `/blog/how-to-format-json-in-vscode`
- `/blog/how-to-reduce-image-size-in-kb`
- `/blog/how-to-remove-duplicate-lines`

Unknown or unpublished article slugs return the custom 404.

The static `/about` route includes section navigation and registry-derived platform status. The statically exported `/contact` route accepts validated `inquiry` and `tool` URL parameters. With the public endpoint and site key configured, the form uses Turnstile and submits to the contact Worker for email delivery.

The reusable legal layout is implemented with the draft `/privacy-policy`, `/terms-and-conditions` and `/disclaimer` routes. All use `noindex, nofollow` and are deliberately excluded from `sitemap.xml` pending legal, operator and production-infrastructure review.

The local `/search` route accepts URL parameters including `q`, `type`, `sort` and `page`. It is marked `noindex` and excluded from the sitemap. Only operational tools, active categories, published articles and implemented public pages can become navigable results.

The production sitemap lists 29 apex URLs: the homepage, About, Contact, Tools
and Blog listings, six active categories, 13 operational tools and five
published articles. Search, legal drafts, error documents, planned tools and
unpublished content are excluded.

Preview HTML is noindex and preview robots.txt allows crawling without
advertising a sitemap. Release robots.txt advertises the apex sitemap and
eligible release HTML is indexable. Search, legal drafts and error documents
retain their noindex directives. Both hosted modes emit noindex headers scoped
to the Pages project hostname and deployment aliases.

Unimplemented destinations are not linked as functional. Shared navigation now resolves category links to their dedicated category routes.
