# Phase 5.10 internal linking

Branch `feat/seo-content-improvements`. Local review on December 17, 2026. The content gap audit and final page keyword mapping identify four tool pages with a directly applicable tutorial. Each now links once to that tutorial from its explanatory text.

## Link map

Guide paths below are under `/blog/`. Tool paths are under `/tools/`. Each guide retains its existing link to the tool in the same row and its category CTA under `/tools/category/`.

| Tool | Guide slug | New anchor on the tool page | Guide CTA category |
| --- | --- | --- | --- |
| json-formatter | how-to-format-json-in-vscode | format JSON in the editor | developer |
| word-counter | how-many-pages-is-1000-words | page estimates for 1,000 words at different line spacings | text |
| remove-duplicate-lines | how-to-remove-duplicate-lines | remove repeated lines while preserving their order | text |
| image-compressor | how-to-reduce-image-size-in-kb | choose compression settings for a target size in KB | image |
| meta-tag-generator | how-to-create-robots-txt-file | Guide-to-tool direction only, for page-level robots directives | seo |

The five guides address distinct tasks. Phase 5.9 already omits the related-article section when the editorial list is empty. The robots.txt guide points readers to SEO Tools and Meta Tag Generator.

## Changed files and git status

- `src/features/json-formatter/json-formatter-page.tsx`, `src/features/word-counter/word-counter-page.tsx`, `src/features/duplicate-lines/duplicate-lines-page.tsx`, and `src/features/image-compressor/image-compressor-page.tsx` contain the four prose links.
- `src/features/blog/article-layout.tsx` uses the catalog descriptions for the duplicate-line and image-compression CTAs. Both previously described operational tools as planned.
- `docs/PHASE_5_10_IMPLEMENTATION_REPORT.md` records this phase.

The JSON page and article layout also contain earlier uncommitted edits. Other pre-existing modified files are `src/data/articles.ts`, `src/features/case-converter/case-converter-page.tsx` and `src/lib/text/case-converter.test.ts`. The Phase 5.8 and 5.9 reports and five phase58 QA scripts were already untracked. Phase 5.10 edits are unstaged and this report is untracked. Changes are local. The Robots.txt Generator branch was untouched.

## Verification

| Check | Local result |
| --- | --- |
| Lint, typecheck, static build | Passed. The build generated 39 static pages. |
| Scoped application and Worker tests | 354 passed in 28 files. The HTML minifier test timed out on the first run alongside the build and lint. The complete scoped retry passed with the original timeout. |
| Route integrity | All 26 exact paths from the keyword mapping returned HTTP 200. All 33 distinct same-origin path/query destinations linked from those pages returned HTTP 200. |
| Exported HTML | With JavaScript disabled, each new prose link appeared exactly once. All five guides linked to their expected tool and category. None of the nine pages had a main-content link to its own route or the unavailable generator. All five guides omitted the empty related-article section. |
| Desktop and mobile | In Chromium at 1440 and 390 pixels, the four new links and five category CTAs were visible and focusable. All nine pages fit the viewport horizontally. |
| Git whitespace check | Passed. |

No unresolved Phase 5.10 issues were found in the local checks. Production behavior and indexing were outside this verification. No commit, push, merge, cherry-pick, deployment or indexing request was performed.
