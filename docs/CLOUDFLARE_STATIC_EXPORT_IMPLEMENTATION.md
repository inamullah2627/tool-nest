# SpiffyTool Cloudflare Pages static export

## 1. Executive summary

SpiffyTool exports its frontend to `out/` for Cloudflare Pages Free. The implementation is on the local branch `feat/cloudflare-static-export`. The canonical origin is `https://spiffytool.com`. Deployment and live contact verification remain manual acceptance steps.

## 2. Files created and modified

| Area | Files |
| --- | --- |
| Build and configuration | `next.config.ts`, `package.json`, `.node-version`, `.env.example`, `scripts/build-static.mjs`, `scripts/serve-static.mjs` |
| SEO and routes | `src/config/site-origin.ts` and its unit test, `src/app/robots.ts`, `src/app/sitemap.ts`, and the tools, tool detail, category, and article route files |
| Directory and images | `src/features/tools-directory/react-tools-page.tsx`, `src/lib/static-image-loader.ts`, and 20 responsive WebP files in `public/blog/` |
| Project documentation and QA | `README.md`, this report, `eslint.config.mjs`, `scripts/interaction-qa.mjs`, `scripts/image-compressor-qa.mjs`, and `scripts/pdf-merger-qa.mjs` |

## 3. Static export implementation

`npm run build` validates the hosted inputs, runs Next.js with `output: "export"`, and writes `out/_headers`. It converts nested Windows segment payload filenames to the flat filenames requested by the Next.js client router. It also removes unused raw Turbopack worker source assets and source maps. The compiled browser worker graphs remain in the export. `npm start` serves the contents of `out/` on loopback for local verification.

## 4. Tools directory

`/tools` prerenders the default catalog. A client component inside its own Suspense boundary reads the query after hydration and synchronizes same-route navigation and browser history. Filter changes still use the existing URL serializer and replace the current history entry. The prerendered directory provides tool and category links for browsers with scripting disabled.

Local Edge checks passed 28 category, availability, and query combinations, including zero-result cases. A matching deep link, repeated query values, same-route URL changes, Back and Forward, and preserving a trailing space while typing also passed. With JavaScript disabled, the default catalog exposed all 13 operational tools and links to the six category pages.

## 5. Image optimization

The homepage and article components use a shared static Next.js loader. It selects existing 384, 768, 1200, and 1600 pixel WebP variants. The original PNGs remain available for social and metadata URLs. Existing alt text, aspect ratios, sizes hints, loading behavior, and layout styling stay in the same components. The 20 variants add 1,118,310 bytes to deployment storage.

At a 390 px viewport and DPR 1, Edge selected three 768 px homepage guide images totaling **101,934 bytes**. Their original PNGs total **4,933,613 bytes**, so the static variants saved **97.9%** against serving those originals. For comparison, requesting the same three covers from the prior runtime optimizer at 640 px and quality 75 returned **54,464 bytes**. The new local transfer was **47,470 bytes larger** than that optimizer sample, using a larger source width and WebP quality 87. These measurements cover image bytes and do not establish a field Core Web Vitals change.

## 6. Dynamic routes and 404 handling

The three slug routes declare `dynamicParams = false` and keep their catalog-derived parameter generators. The sitemap and robots handlers explicitly declare static rendering. The export contains 33 public pages, the root `404.html`, and Next.js's internal `_not-found.html` copy. The local validation server serves the custom document with HTTP 404 for missing URLs. Check Cloudflare's handling of extensionless, nested, and unknown paths against the deployed preview. [Cloudflare Pages serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)

## 7. Cloudflare headers

The build emits `nosniff`, `strict-origin-when-cross-origin`, and `X-Frame-Options: DENY` for static responses. Preview indexing rules use HTTPS hostname patterns. No Content Security Policy was introduced. [Cloudflare Pages header syntax](https://developers.cloudflare.com/pages/configuration/headers/)

## 8. Preview indexing protection

Preview builds include HTML noindex and permit crawling via robots.txt without advertising a sitemap. Both hosted modes generate noindex headers for the configured project root and its branch and deployment aliases. The apex has no matching noindex header rule. Verify deployment responses on all three Pages hostname forms and the eventual apex. [Cloudflare Pages previews](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

## 9. Environment validation

Hosted Pages builds require explicit `TOOLNEST_ENV=preview` or `release`. Both modes require the exact apex origin, a valid Pages project hostname, the current contact endpoint, and a public Turnstile site key. On Pages, the build checks the configured project hostname against `CF_PAGES_URL`. Local mode defaults to localhost. The checked-in Node pin is `26.14.0`, the version used for local validation. All six rejection checks passed for absent mode or hostname, a mismatched project, an incorrect API endpoint, an absent site key, and a wrong canonical origin.

## 10. SEO regression results

Compared 34 documents, including the custom 404, with the existing regular production-build HTML after substituting the planned apex for the baseline's localhost origin. Titles, descriptions, headings, canonical tags, Open Graph and Twitter tags, JSON-LD, and internal link sets matched. Breadcrumbs were covered by the link and schema comparisons. Release sitemap, robots.txt, and llms.txt matched after the same origin substitution. Preview HTML carried noindex on all compared pages, kept the apex canonicals, and omitted the robots.txt sitemap declaration. Search and legal directives matched the release baseline.

The first browser pass found 404s on some prefetch payloads produced by the Windows build. After normalization, the directory and SEO browser rerun passed with zero observed failed asset requests or browser errors.

## 11. Browser functionality results

| Tool | Local result |
| --- | --- |
| JSON Formatter | Passed. Worker processing, tree view, clipboard, uploads, downloads, and mobile layout. |
| HTML Formatter | Passed. Worker formatting and minification. |
| CSS Minifier | Passed. Worker minification and beautification, invalid input, stale output, and no external fetch. |
| Word Counter | Passed. Worker analysis and user interactions. |
| Case Converter | Passed. Worker conversion and user interactions. |
| Remove Duplicate Lines | Passed. Duplicate removal and user interactions. |
| Text Cleaner | Passed. Cleaning and user interactions. |
| Meta Tag Generator | Passed on retest after the prefetch fix, including clipboard, download, and Axe. |
| URL Slug Generator | Passed. Input conversion and user interactions. |
| Open Graph Generator | Passed. Preview and generation workflow. |
| Date Difference Calculator | Passed. Leap-year, month-end, and business-day coverage. |
| Image Compressor | Passed. Compression, dimensions, resize, output downloads, 20-image ZIP, comparison controls, responsive layouts, and Axe. |
| PDF Merger | Passed. PDF.js workers, preview and zoom, selected and reordered pages, rotation, verified output downloads, and no uploads. |

All 13 tool suites passed locally after retesting. The route and accessibility matrix produced zero failures across 33 routes, six viewport widths, 25 unavailable paths, and four keyboard scenarios. The directory and navigation suite passed all 22 assertions. The contact suite passed under mocked verification and submission.

Initial browser failures exposed missing Windows prefetch files and stale QA assumptions. The interaction script now uses the existing headings. Image QA waits for stable output instead of a brief busy label. PDF QA allows bodyless same-origin HEAD probes while still rejecting external requests or uploads. The final PDF run recorded 21 worker events and a 554 ms maximum long task across the whole local harness.

## 12. Build and output statistics

| Final clean Windows build | Duration | Files | Bytes | HTML files |
| --- | ---: | ---: | ---: | ---: |
| Preview | 128.24 s | 269 | 18,453,327 | 35 |
| Release | 65.39 s | 269 | 18,446,020 | 35 |

The five preserved social PNGs are the largest files at 1,848,270, 1,832,197, 1,700,435, 1,596,087, and 1,489,256 bytes. The PDF.js browser worker is next at 1,327,591 bytes, followed by the largest JS chunk at 747,617 bytes. Both export inventories passed flat navigation-payload, file size, file count, and public artifact checks.

Lint and typecheck passed. Vitest passed **320 tests across 24 files**, with zero failures. Browser verification was local, including 13 passing tool suites, the directory and accessibility matrix, and the mocked contact suite.

The Pages Free limits are 500 builds per month, one concurrent build, 20 minutes per build, 20,000 files per site, and 25 MiB per file. [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

## 13. Security verification

Private environment files, the export, and QA evidence are ignored by Git. A targeted scan found no candidate private keys, Gmail addresses, or common Cloudflare, GitHub, and OAuth token patterns in the release output. The scan could not compare against an unknown private recipient value or arbitrary-format credentials. The release contained no raw worker TypeScript, source maps, internal Markdown, or tracked screenshots. The lockfile stays in place.

Existing tracked PDF screenshots show PDF filenames, including an invoice-like filename, and a document thumbnail. Treat those fixtures as potentially sensitive before sharing the repository. The screenshots remain outside `out/`.

## 14. Contact form preservation

The existing frontend calls `https://spiffytool-contact.inamassar26.workers.dev/api/contact`. Local browser verification uses a simulated Turnstile widget and intercepts submissions. Actual widget authorization, Turnstile Siteverify, and Gmail receipt remain separate manual checks.

## 15. Recommended Cloudflare Pages settings

See the [README](../README.md#static-build-and-deployment-origin) for the
current project hostname and indexing cutover settings. The verification
results in this report describe the original static export work.

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (Static HTML Export) |
| Build command | `npm run build` |
| Build output directory | `out` |
| Root directory | Repository root |
| Node.js | `NODE_VERSION=26.14.0` on Pages build image v3 |
| Production branch | `main`, after merging the approved local branch into the repository's production branch |
| Preview branch strategy | Enable selected non-production branches and use one stable branch alias for manual testing |
| Preview mode | `TOOLNEST_ENV=preview` |
| Production mode | `TOOLNEST_ENV=release` |
| Site origin in both environments | `NEXT_PUBLIC_SITE_URL=https://spiffytool.com` |
| Pages project hostname in both environments | `TOOLNEST_PAGES_HOSTNAME` set to the actual assigned bare project hostname |
| Public contact endpoint in both environments | `NEXT_PUBLIC_CONTACT_API_URL=https://spiffytool-contact.inamassar26.workers.dev/api/contact` |
| Public Turnstile key in both environments | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set to the existing widget's public site key |

[Pages build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Pages build image and Node override](https://developers.cloudflare.com/pages/configuration/build-image/)

## 16. Remaining manual configuration

The local export used a fixture Pages hostname and a dummy public Turnstile key. Rebuild on Pages with the assigned project hostname and real public key for the deployment acceptance test.

1. Create or connect the Pages project only after approval. Set the assigned project hostname before the first build and configure the preview and release variables separately.
2. Verify HTTP noindex on the project root, stable preview alias, and hash preview. Check crawlable preview robots.txt, real HTTP 404 responses, static asset MIME types under `nosniff`, and browser navigation on Cloudflare.
3. Check the contact UI with mocks first. For a live preview test, separately authorize only the exact preview hostname in the widget and its HTTPS origin in the existing Worker allowlist. Remove both temporary entries after testing. Confirm Gmail receipt during the authorized manual test.
4. Attach the apex after preview acceptance. Configure a permanent WWW-to-apex redirect and a project-root Pages hostname redirect, preserving path and query. Recheck eligible apex pages for indexability and search and legal pages for their existing directives.

## 17. Known limitations

The Windows sandbox required network permission for the existing Google Fonts build and permission to launch Edge for browser QA. The application retains its build-time font fetches. Linux build performance, Cloudflare routing and headers, and field Core Web Vitals remain pending.

## 18. Rollback

Before deployment, switch away from the feature branch once its changes are safely saved. The original branch retains the pre-export configuration. After deployment, use a previously verified Pages deployment for rollback, then confirm the active build's indexing rules, canonical URLs and 404 response. For a first deployment with no previous Pages release, restore the prior site routing through the separately approved DNS and hosting process.
