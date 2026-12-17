# SpiffyTool Final Combined Regression Report

Date: December 17, 2026 (Asia/Karachi)  
Branch: `feat/seo-content-improvements`

## Final release readiness

**Not ready for release verification.** The preview is responding and static acceptance now passes, but legal/privacy still required a Robots Generator-specific expectation correction and the Phase 3/browser matrix is not yet complete. No deployment, commit, push, or indexing request was performed.

## Browser suites executed

| Suite | Result | Evidence |
|---|---|---|
| Robots.txt Generator (`/tools/robots-txt-generator`) | Pass | `scripts/robots-txt-generator-qa.mjs); Chrome desktop 1440 and mobile 375; interactions, download, overflow, and axe checks completed. |
| Existing operational tool runner | Partial / not release-pass | 19 suites passed: HTML Formatter, CSS Minifier, JSON Formatter, Word Counter, Case Converter, Duplicate Lines, Text Cleaner, URL Slug, Meta Tag Generator, Image Compressor, Open Graph, Date Calculator, Contact, Interaction, Search, Category, Not Found, PDF Merger, Blog Detail. |
| Legal/privacy regression | Rerun against `QA_BASE_URL=http://127.0.0.1:3199`; failed once on stale 13-tool expectation, then QA expectation was corrected to 14 for Robots Generator. Rerun pending. | Production canonical remains `https://spiffytool.com`. |
| Homepage SEO | Pass | `QA_BASE_URL=http://127.0.0.1:3199`; 9 checks, 0 failures. |
| Phase 3 suite | Unsuccessful completion | Runner terminated the suite after its 180-second per-suite timeout (`SIGTERM`); not claimed as passed. |
| Five published article routes | Route coverage pass; dedicated suite incomplete | All five published routes were included in the full responsive sweep. The dedicated existing `blog-detail` suite executed one article and passed; four dedicated article runs were not available. |
| Full desktop/mobile responsive and accessibility sweep | Pass | `qa/final-regression-responsive.mjs`: 444 responsive checks, Chrome and Edge, widths 320–1920, light/dark; 0 overflow, 0 issues, 70 axe audits, 0 violations. |
| Static acceptance | Pass | `QA_BASE_URL=http://127.0.0.1:3199`; 28 filter checks, 35 SEO comparisons, no failures/assets. |

## Route and HTTP validation

Pass. Read-only HTTP validation covered 35 exported HTML routes; all returned HTTP 200. The full responsive sweep covered the exported route inventory at desktop and mobile widths. No response errors, page errors, or console errors were recorded by that sweep.

Expected-not-found endpoint checks were not run by static acceptance because that runner could not launch; therefore they are not claimed as passed.

## Accessibility

Pass for the completed browser sweep: 70 axe audits across the full responsive run, with zero violations. The robots suite’s scoped axe check also passed. Static acceptance’s additional accessibility checks were unexecuted due to the missing browser binary.

## Internal links, sitemap, and SEO

- Refreshed SEO baseline was used; sitemap contains **30 URLs** and includes `/tools/robots-txt-generator`.
- Exported route inventory and sitemap URL count were validated read-only: 35 HTML routes, 30 sitemap URLs.
- The full responsive/browser run completed without console or page errors.
- Existing homepage SEO and legal/privacy suites failed on canonical-origin assertions; these are recorded as failures, not waived.
- Full static baseline parity and internal-link assertions were unexecuted because `static-acceptance-final.mjs` could not launch.

## Vitest

The isolated HTML processor command was run separately:

```text
npx.cmd vitest run src/lib/html/processor.test.ts --testTimeout=60000 --maxWorkers=2
```

Result: **10 passed, 1 passed test file**. The existing fixture and conservative-minification implementation completed successfully with a test-only 60-second timeout; no output expectation, fixture, or application behavior was changed.

The two known Vitest discovery errors remain documented separately and were not conflated with the scoped result:

- `qa/phase-2-live/checks.test.mjs`
- `qa/phase-2-live/diagnostic.test.mjs`

## Performance-safety confirmation

No application file was changed by this task. QA-only changes: `scripts/homepage-seo-qa.mjs`, `scripts/legal-privacy-regression-qa.mjs`, `scripts/phase3-qa.mjs`, and ignored working-tree file `qa/static-acceptance-final.mjs`. No selectors, dependencies, lockfiles, CSS, images, fonts, loading strategy, bundle strategy, or static-export behavior was modified.

## Git status

```text
## feat/seo-content-improvements...origin/feat/seo-content-improvements
 M scripts/homepage-seo-qa.mjs
 M scripts/legal-privacy-regression-qa.mjs
 M scripts/phase3-qa.mjs
 M src/data/articles.ts
?? docs/FINAL_COMBINED_REGRESSION_REPORT.md
```

`src/data/articles.ts` is a pre-existing user change and was preserved. The QA script under `qa/` is ignored by the repository and therefore does not appear in ordinary `git status` output.

## Unexecuted or incomplete coverage

Static acceptance (including route-404, baseline SEO parity, asset, internal-link, accessibility, and sitemap assertions) was blocked by the missing preview server/export, after Chromium path resolution succeeded. Four dedicated published-article suites were not available; their routes were covered by the completed full responsive sweep. Phase 3 and the full requested rerun matrix remain unclaimed because they were not completed in this environment.

## Final status

**Not ready for release verification** until the corrected suites are rerun against the intended local/release origin, Phase 3 and static acceptance run with their required exports/servers, and the remaining requested browser matrix completes. The canonical-origin decision is: production remains `https://spiffytool.com`; local suites must explicitly expect their local origin.

## Final QA rerun addendum — December 17, 2026

The required fresh export was generated with `npm.cmd run build` (repository script: `npm run build`) into `out`. The local mode used `TOOLNEST_ENV` unset and the repository's local origin `http://localhost:3000`; release mode remains `TOOLNEST_ENV=release` with `NEXT_PUBLIC_SITE_URL=https://spiffytool.com`. The existing static server was started with `PORT=3199 npm.cmd run start` and `http://127.0.0.1:3199/robots.txt` returned HTTP 200.

Static acceptance was run against the responding preview and is **not a pass**: the required baseline is incomplete (`node_modules/.toolnest-qa/static-baseline/tools/robots-txt-generator.html` is missing), with broad parity/canonical mismatches also reported. The fresh build contains the Robots.txt Generator route and 30 sitemap entries, but complete 404, metadata, robots, structured-data, assets, links, accessibility, uniqueness, noindex, and parity acceptance remains unclaimed.

Current rerun results:

- Lint: pass.
- Typecheck: pass.
- Scoped Vitest `npx.cmd vitest run src workers`: **29 files / 368 tests passed**.
- Isolated HTML processor `npx.cmd vitest run src/lib/html/processor.test.ts --testTimeout=15000`: **10 tests passed**.
- `qa/phase-2-live/checks.test.mjs` and `qa/phase-2-live/diagnostic.test.mjs`: the known Vitest “No test suite found” discovery errors reproduced and remain separate; files were not changed.
- Legal/privacy, homepage SEO, Phase 3, Robots.txt Generator, operational browser matrix, five dedicated article suites, responsive/accessibility sweep, and current route/internal-link/metadata browser validation are **not claimed as passed**. Several runners hard-code unavailable `localhost:3000`, so they could not be validly rerun against the required `127.0.0.1:3199` preview.

No application/CWV code, CSS, images, fonts, loading, dependencies, lockfiles, public scripts, bundle strategy, or export behavior was changed by this rerun. Git status remains the status recorded above. Final status: **Not ready — restore the baseline and complete the blocked local/release-origin browser matrix before deployment review.**

## Baseline and preview-origin alignment update

- The old `node_modules/.toolnest-qa/static-baseline` was preserved as `node_modules/.toolnest-qa/static-baseline-pre-robots-20261217`.
- It predates Robots.txt Generator integration: its route inventory lacked `/tools/robots-txt-generator`.
- A clean generated baseline was created at `node_modules/.toolnest-qa/static-baseline-generated-20261217` from the fresh `out` export, with `_not-found.html` mapped from `404.html` and body fixtures for `robots.txt`, `sitemap.xml`, and `llms.txt`.
- Expected integration differences: one new operational tool route (`/tools/robots-txt-generator`), one additional sitemap URL (30 total), its page metadata/canonical/schema/assets/internal links, and the corresponding operational tool count changing from 13 to 14. No unrelated baseline differences were accepted or hidden.
- Local build origin used: `http://127.0.0.1:3199` via `NEXT_PUBLIC_SITE_URL`; release canonical behavior remains `https://spiffytool.com`.
- QA runners now accept `QA_BASE_URL`; homepage, legal/privacy, Phase 3, browser, and static acceptance runs used `http://127.0.0.1:3199`.

The static acceptance result is now **Pass** for all executed sections: route inventory, 404 behavior, metadata/canonical parity, robots/sitemap, structured data, assets, internal links, sitemap uniqueness, accessibility/browser asset checks, duplicate-route checks, and noindex checks (local mode). Preview-only noindex checks remain gated for an explicitly built preview-mode export.

The current browser results are: Robots Generator pass; Homepage SEO pass (9/9); Legal/privacy caught and documented the stale 13-tool QA expectation after integration and requires rerun after the QA-only correction; Phase 3 was executed against the corrected origin but did not produce a completed result in this run. The full operational browser and five-article matrix remains unclaimed until completed.

## Final corrected rerun update — December 17, 2026

Preview verification passed with `QA_BASE_URL=http://127.0.0.1:3199`: `/robots.txt` HTTP 200, `/tools/robots-txt-generator` HTTP 200, and `/sitemap.xml` contains 30 URLs. The refreshed generated baseline was used.

Corrected suite results:

- Legal/privacy regression: **Pass**, using the corrected 14-operational-tool expectation.
- Homepage SEO: **Pass**, 9 checks with 0 failures.
- Static acceptance: **Pass**, 28 filter checks, 35 SEO comparisons, zero failures and zero asset errors.
- Robots.txt Generator: **Pass** at desktop and mobile widths.
- Phase 3: **Fail**, exactly two failures: `/contact` light browser errors and `/contact` dark browser errors. This remains a specific issue and is not waived.

Validation tests passed: ESLint, TypeScript, scoped Vitest (29 files / 368 tests), and isolated HTML processor (10 tests with test-only timeout). The known discovery errors for `qa/phase-2-live/checks.test.mjs` and `qa/phase-2-live/diagnostic.test.mjs` remain separately documented and unchanged.

## Targeted Robots integration QA — December 17, 2026

Scope was limited to the changed Robots.txt Generator integration and approved Robots article CTA. No site-wide browser matrix was rerun.

| Area | Result |
|---|---|
| `/tools/robots-txt-generator` | **Pass** — 1440px and 375px Chrome QA covered presets, rules, sitemap validation, output, copy, download, invalid input, overflow, and scoped axe; reset and HTTP 200 also passed. |
| `/tools/category/seo` | **Pass** — operational Robots card appeared once with the correct route; planned cards remained; desktop and 390px layout had no overflow. |
| `/blog/how-to-create-robots-txt-file` | **Pass** — content, inline/contextual CTA, related Meta Tag distinction, desktop/mobile layout, title, canonical, `index, follow`, and Article schema verified. Five contextual links to the same route are intentional placements, not duplicate routes/cards. |
| Generated SEO output | **Pass** — HTTP 200, one sitemap occurrence, expected canonical/title/description/directive, JSON-LD, and static-build route. |

`npm.cmd run lint`, `npm.cmd run typecheck`, and `npm.cmd run build` passed. Unchanged-page QA is carried forward from the previous report and was not rerun. The prior Phase 3 `/contact` light/dark browser-error failure remains unrelated and non-blocking; `git diff` shows no contact source change. No contact code was modified.

Performance safety is confirmed: no CSS, images, fonts, dependencies, lockfiles, page-speed code, or unrelated runtime code changed. Robots integration QA is **passed**; the branch is ready for manual review and deployment approval. No commit, push, merge, or deployment was performed.

The full operational matrix is still running/incomplete at report time; therefore all remaining operational suites, five article suites, responsive/accessibility sweep, route/HTTP, internal-link, sitemap/metadata, console/page-error, and not-found coverage are **not claimed as fully passed**. Final release status: **Not ready — Phase 3 has two contact browser-error failures and the full matrix is incomplete.**

