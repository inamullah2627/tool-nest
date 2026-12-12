# SpiffyTool security header compatibility assessment

## 1. Executive summary

SpiffyTool builds a Next.js static export for Cloudflare Pages. The header generator now enforces three independently tested CSP directives while retaining the existing sitewide protections and hostname-scoped indexing rules. The broader resource policy was evaluated locally in report-only mode. Its remaining compatibility checks include the configured Turnstile widget and additional PDF formats.

## 2. Existing security headers

| Header | Source and generated behavior |
| --- | --- |
| `X-Content-Type-Options: nosniff` | `/*` rule. Script and stylesheet responses must carry the correct content types. |
| `X-Frame-Options: DENY` | `/*` rule. Protects the site's own documents against framing. |
| `Referrer-Policy: strict-origin-when-cross-origin` | `/*` rule. Cross-origin HTTPS requests generally receive only the origin as referrer. |
| `Content-Security-Policy` | Added to the same `/*` rule. Enforces `frame-ancestors 'none'; object-src 'none'; base-uri 'none'`. |
| `X-Robots-Tag: noindex` | Preview and release builds emit separate rules for `spiffytool.pages.dev` and `:deployment.spiffytool.pages.dev`. The apex and www production hostnames fall outside both rules. An export built in preview mode also has content-level indexing safeguards, so use release mode for the production domain. |
| `Cache-Control` | The generator defines no cache override. Pages supplies its normal caching behavior, including ETags and revalidation. |

The source is [build-static.mjs](../scripts/build-static.mjs). It writes `out/_headers` after the export completes. The global path pattern covers Pages-served documents, JavaScript, CSS, fonts, images and worker assets. Check the custom 404 response and redirects at the edge because local serving cannot establish platform response behavior. [Cloudflare Pages serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)

The contact Worker sets `Cache-Control: no-store` and varies responses by origin and preflight headers. It supplies CORS for allowed origins and approved methods and headers. These are source observations. [Contact Worker](../workers/contact/index.ts)

## 3. Application resource inventory

| Scope | Resource and behavior |
| --- | --- |
| Shared shell | Next.js executable inline bootstrap and route-dependent hydration payloads, local JavaScript chunks and static navigation payloads, next-themes initialization, exported CSS, inline style attributes and self-hosted Inter, Plus Jakarta Sans and JetBrains Mono from `next/font`. |
| Pages with SEO and imagery | JSON-LD script elements are structured data. SVG icons, favicons, article covers and the default social image are local. SVG elements rendered directly in markup require no image fetch. |
| JSON, HTML, CSS and Word Counter | Worker modules are emitted as local JavaScript chunks. Navigation and worker startup need correct MIME types with `nosniff`. |
| PDF Merger | Lazy PDF.js and a same-origin PDF.js worker. The preview renders locally to canvas from bytes. Generated PDF downloads use blob URLs. The test fixtures leave WebAssembly and dynamic evaluation requirements for other PDF.js code paths open. |
| Image Compressor | Local file input, object URLs for previews and results, local canvas processing, and lazy ZIP generation. Data and blob image URLs belong in `img-src`. |
| Open Graph Generator and text tools | Local image previews and generated downloads. Generated links and markup are output; browser-generated downloads do not require a remote fetch. |
| Contact | Turnstile loads its script and frame from `challenges.cloudflare.com`. The browser POST goes to the configured contact Worker via fetch. The Worker handles Siteverify and mail delivery separately. |

Client navigation preserves the originating document's CSP. Any future route-scoped policy must cover direct loads and navigation to Contact or a worker-backed tool from other routes.

## 4. Proposed CSP and rationale

```text
default-src 'none';
script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com;
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
connect-src 'self' https://spiffytool-contact.inamassar26.workers.dev;
worker-src 'self';
frame-src https://challenges.cloudflare.com;
frame-ancestors 'none';
object-src 'none';
base-uri 'none';
form-action 'none'
```

`default-src` denies resource types lacking their own directive. `script-src` covers Next.js, the theme bootstrap and Turnstile. `style-src` covers exported CSS and inline styling. Image-only data and blob allowances support local previews. Same-origin connections cover navigation, and the exact Worker origin covers contact. `worker-src` allows same-origin worker chunks. `frame-src` allows the challenge iframe. `form-action 'none'` is a test hypothesis because contact uses a submit handler and fetch. The three baseline directives prevent embedding, plug-in objects and injected base URLs. Confirm actual Turnstile network behavior before adding any additional origin. [Cloudflare Turnstile CSP guidance](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)

The inline script allowance leaves a substantial script-injection gap. Keep safe rendering and validation as primary controls. The candidate omits `unsafe-eval`, wildcard sources and marketing domains. The fresh preview export had 211 distinct executable inline-script hashes, with up to 22 on one document. At roughly 54 characters per SHA-256 source expression, the global list alone exceeds the 2,000-character Pages line limit. Document-specific hash lists can fit individually in this sample. Reassess generation, canonical URL coverage, 404 behavior, and rule composition on every build before using them. All 34 preview documents contained inline style attributes. Next.js request-time nonce integration requires dynamic rendering. [Next.js CSP guidance](https://nextjs.org/docs/app/guides/content-security-policy)

## 5. Report-only method

Use the repository static server behind a temporary loopback header wrapper and launch installed Microsoft Edge through Playwright. Attach a browser listener before application scripts execute and collect `securitypolicyviolation` events, console diagnostics and uncaught page errors in local QA output. Intercept Turnstile for the existing contact mock and intercept the contact API to prevent real submissions. The loopback response headers prove harness delivery. Cloudflare rule matching and the real widget require live checks.

Edge loaded the homepage, directory, all six categories, all 13 operational tools, all five articles, search, contact and the three legal pages with the report-only header on the fresh and archived preview exports. The missing-route test returned the expected 404. These checks establish document navigation coverage. Interaction suites have their own results below.

## 6. Browser violations

The report-only harness deliberately loaded a data-URL script. Edge recorded `script-src-elem` with disposition `report`. The enforcement harness deliberately inserted a base URL. Edge blocked it and recorded `base-uri` with disposition `enforce`. Both events matched their console diagnostics and originated in the harness.

The captured logs contained the synthetic controls and no application CSP violations. On the final release export, Edge also blocked a synthetic plug-in object and same-origin framing. The observed coverage includes mocked Turnstile and the PDFs in the QA fixtures. The actual challenge and additional PDF formats remain unverified.

## 7. Enforcement decision

The generated `/*` rule now enforces `frame-ancestors 'none'; object-src 'none'; base-uri 'none'`. It preserves the existing frame-denial intent and constrains objects and base URLs. Under temporary enforcement, the same route matrix loaded with the expected HTTP statuses and the synthetic base URL was blocked. The enforced directives govern embedding SpiffyTool, plug-in objects, and document base URLs. Turnstile's outgoing iframe, application scripts, workers and fetches remain outside their scope.

The broader resource policy remains report-only in the temporary harness. The export contains no report-only header, reporting endpoint, or new Permissions Policy. Live widget and platform checks remain open.

## 8. Permissions Policy criteria

The temporary enforcement run used `camera=(), microphone=(), geolocation=()`. Edge's feature-policy API confirmed all three capabilities were denied on the route matrix. File inputs, canvas and clipboard use distinct browser capabilities. Full interaction verification and the real Turnstile challenge are required before adding this header to the export.

## 9. HSTS and cross-origin policies

Defer HSTS until apex and www HTTPS behavior, certificate coverage, redirects and relevant subdomains are confirmed. Obtain separate approval for preload or `includeSubDomains`. Defer COOP, COEP and CORP until an application requirement and an interoperability assessment justify them.

## 10. Cloudflare Pages compatibility

The generator uses three rules in hosted modes. HTTPS absolute patterns select a hostname, and the hostname placeholder matches a single label such as a branch alias or deployment hash. Rules apply in file order. Repeated header names from matching rules are comma-joined, so a later route-specific rule is not a standalone override. For a true override use the documented detach operation or disjoint rules. Pages permits 100 rules and 2,000 characters per complete line. Cloudflare supplies preview noindex by default for preview deployments. Retain the explicit project-domain rule and verify the effective headers on each hostname. Pages Functions and the separate contact Worker own their response headers. [Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/) · [Cloudflare preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

Forty local HEAD checks passed across the project hostname, representative branch and hash aliases, the apex and www. The checks used the final generated rules and covered HTML, custom 404, JavaScript, CSS, fonts, images, and both framework and PDF.js worker assets. Cloudflare edge responses remain unverified because the local HTTPS probes did not connect.

## 11. Changed files

- [build-static.mjs](../scripts/build-static.mjs) emits the baseline CSP once for all Pages static responses.
- This assessment records the test evidence and live verification procedure. The temporary test harness and logs are stored in the ignored `qa/` directory.

## 12. Automated and browser regression results

- Full repository lint passed.
- TypeScript check passed.
- The first Vitest run passed 330 of 331 tests across 26 files. One HTML minifier test exceeded the default 5-second timeout. Both the complete retry and the post-change run with `--testTimeout=60000 --maxWorkers=2` passed all 331 tests in all 26 files.
- Mocked contact QA passed under report-only and basic enforcement. It covered responsive layout, field validation and presets, failed and successful responses, duplicate-submission prevention and accessibility. The mock supplied a token without a real Turnstile iframe.
- The fresh preview Search suite passed URL state, history, filtering, keyboard interaction, responsive layouts, dark mode, accessibility and sitemap exclusion. URL Slug Generator and Remove Duplicate Lines passed their fresh preview interaction suites.
- On the archived preview export, HTML Formatter, CSS Minifier, Word Counter, Case Converter, Date Calculator, Text Cleaner, Image Compressor and the article detail suite passed. Image Compressor also passed under baseline enforcement, including file selection, comparison previews and ZIP extraction. Edge exercised PDF preview rendering, navigation, zoom, page selection and generated downloads under both policies. The archived PDF logs demonstrate those interactions but do not contain the final whole-suite pass marker.
- All 13 operational tool suites passed under report-only CSP across the fresh preview and release exports. Release also passed homepage SEO, categories, custom 404, mocked contact, navigation and interactions, and legal and privacy regression under report-only CSP. The JSON suite also passed on the same export without CSP. It covered worker processing, tree and large plain-text output, clipboard, favorites, upload and download.
- The current release PDF Merger, Open Graph Generator and site interaction suites passed under the enforced baseline and Permissions Policy, including PDF previews and generated downloads, local image previews, navigation and theme controls.
- With the final generated CSP, Edge passed the full route matrix again and passed the mocked contact suite. The final generated header run used the actual release `_headers` through the loopback server.
- Early browser runs included navigation timeouts, a startup race before the fresh-preview server accepted requests, and snapshot differences in the static Search heading, Duplicate Lines metadata, privacy settings and the exported internal not-found page. The category script expects indexable release metadata, which the preview export intentionally suppresses. Results from a later batch that fell back to default ports were excluded.

## 13. Preview and release builds

Standard preview and release builds passed after the header change with the production canonical origin, the Pages project hostname, the existing public contact endpoint and a public Turnstile test site key. An earlier repository release attempt picked up files from a temporary source copy under the broad TypeScript include patterns as the copy was being removed. After the copy was removed, the standard release retry passed. Both final modes generated byte-identical `_headers` files and sitemaps, and the sitemap stayed byte-identical to the pre-change build. Build verification with a test key does not establish deployed widget behavior.

## 14. SEO, privacy and performance

The fresh preview and release exports had the same 29 sitemap URLs as the archived exports and each contained five published article documents. The catalog currently contains five article records, all published. The three pending legal URLs are outside the sitemap and their HTML declares `noindex, nofollow` in both modes. Preview home declares `noindex, follow` and preview robots.txt omits the sitemap advertisement. Release home permits indexing and release robots.txt advertises the production sitemap. Search retains its own noindex in both modes.

Contact secrets and sender and recipient configuration are Worker bindings. The public export scan found no matches for the checked secret or recipient binding names or common Analytics and AdSense integrations. The assessment adds no runtime code or requests. The existing application keeps dedicated tool entry points, local fonts, lazy PDF.js and ZIP dependencies, large-output handling, responsive article covers and current prefetch settings. This was a source and export review, without a new benchmark.

## 15. Manual live verification checklist

1. Inspect GET and HEAD responses on the Pages project hostname, a branch alias, a hash alias, the production apex and www. Check redirects and the final destination independently.
2. On each relevant hostname, inspect the homepage, an extensionless route, a missing route, JavaScript and CSS chunks, a WOFF2 font, an image, and compiled formatter and PDF worker assets. Verify status, MIME type, existing security headers and cache behavior. Look for duplicate headers and verify 404 status and custom body.
3. Verify `X-Robots-Tag: noindex` on all Pages variants and its absence on indexable release routes. Check production robots.txt, canonical URLs, sitemap entries and route-level robots metadata. Keep legal pages in their pending-publication state.
4. On a controlled deployment, capture browser CSP events and console output during direct loads and client navigation. Exercise theme changes, favorites, history, clipboard, workers, previews and downloads.
5. Verify the actual Turnstile widget renders and issues a valid token on authorized hostnames. Record the script, frame, and connection origins and pre-clearance behavior if configured. Use authorized staging infrastructure for an end-to-end delivery check.
6. Check contact Worker OPTIONS and safe error responses for CORS, expected origin handling, content type and cache behavior. Confirm Siteverify and delivery through the authorized staging workflow.
7. Confirm HTTPS certificate validity on apex and www, HTTP redirects, and subdomain readiness before proposing HSTS.

## 16. Production readiness

The narrow baseline is ready for manual review. Production readiness remains conditional on verifying HTTPS, Cloudflare response behavior, real Turnstile interoperability and authorized contact delivery.

## 17. Manual review

The header change and this assessment are ready for manual review and commit on `minor-issue`. This branch was used without committing, pushing, deploying, altering Cloudflare settings or publishing the pending legal documents.
