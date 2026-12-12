# Contact form implementation report

This report records the original contact implementation and its verification.
Use the [README](../README.md#static-build-and-deployment-origin) for current
static export and Pages settings. The export limitation recorded below was
resolved in the [static export implementation](CLOUDFLARE_STATIC_EXPORT_IMPLEMENTATION.md).

## 1. Executive summary

SpiffyTool's contact form now submits to a separate Cloudflare Worker after a Turnstile check. The Worker validates the submission, then uses Cloudflare Email Service to send it to the configured inbox. Production deployment and confirmed Gmail receipt are pending.

## 2. Existing form audit

The contact page had five required fields (name, email, inquiry type, subject, message), an optional catalog tool for bug reports and feature requests, a 2,000-character count, short links that preselected inquiry and tool, and inline validation. The submission adapter always reported unavailable. The Privacy Policy documented that behavior. Reading search parameters in the server page also made the contact route request-dependent.

The route still renders the existing page and breadcrumb data. A small client component now reads query presets, allowing the contact page to prerender. Contact SEO metadata, branding and layout are preserved. The contact FAQ and its structured data now describe email processing.

## 3. Implementation details

The browser loads Turnstile on the contact page when the public endpoint and widget key are configured. It posts JSON without credentials and shows accessible progress, errors and acceptance. It disables the controls during submission, keeps entries on failure, clears them after acceptance and obtains a fresh challenge for the next attempt.

The Privacy Policy describes the submitted fields, the purpose of processing, Turnstile, the Worker and email handling. Existing draft and indexing status remain in effect.

## 4. Files

- Worker, configuration and tests in `workers/contact/`.
- Contact route and UI in `src/app/contact/page.tsx` and `src/features/contact/`.
- Shared validation, browser fetch and helper tests in `src/lib/contact/`.
- Privacy disclosure in `src/features/legal/privacy-policy-page.tsx`.
- Browser checks in `scripts/contact-qa.mjs`. Configuration examples and ignore patterns in `.env.example` and `.gitignore`.

## 5. Worker architecture

`POST /api/contact` passes exact origin and method checks, the Cloudflare rate limiter, bounded UTF-8 JSON parsing, field validation and Siteverify. The verified hostname must match the request origin's hostname, and the verified action must be `contact`. After those checks, `EMAIL.send()` receives a fixed sender and recipient and a plain-text message. Only the validated visitor address goes into Reply-To. HTTP 200 means the email binding accepted the request. `OPTIONS /api/contact` handles allowed browser preflights.

Cloudflare documents structured `send()` and `replyTo` support, and Free plan sending to verified recipients. [Workers email API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/) · [Email Service plan compatibility](https://developers.cloudflare.com/email-service/)

## 6. Environment variables

| Where | Name | Value |
| --- | --- | --- |
| Next.js build | `NEXT_PUBLIC_CONTACT_API_URL` | `https://spiffytool-contact.inamassar26.workers.dev/api/contact` |
| Next.js build | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public site key for the existing Managed widget, supplied manually |
| Worker variable | `ALLOWED_ORIGINS` | `https://spiffytool.com` or a comma-separated list of exact approved origins |
| Worker variable | `CONTACT_FROM_EMAIL` | `contact@spiffytool.com` |
| Worker encrypted secret | `CONTACT_TO_EMAIL` | The existing verified recipient |
| Worker encrypted secret | `TURNSTILE_SECRET_KEY` | The existing widget`s secret |

The production config declares the existing `EMAIL` binding and the new `CONTACT_RATE_LIMIT` binding. Secrets belong in Cloudflare. The Worker config contains only their names.

## 7. Security measures

The Worker limits submissions to five POST attempts per Cloudflare edge IP per 60 seconds and accepts up to 16 KiB of JSON, including streamed requests without Content-Length. It checks required fields, limits lengths, verifies catalog slugs and rejects unknown properties. Exact origin checks and no wildcard CORS restrict browser access. Siteverify independently enforces short-lived, single-use tokens. The Worker fails closed when required configuration is missing or a provider fails. It neither logs private email addresses, tokens and contents nor returns provider errors.

## 8. Verification results

- The 20 focused tests passed. They cover valid acceptance, required fields, invalid email and header injection, empty and oversized payloads, token absence and rejection, origin and preflight, methods, media type, duplicate tokens, throttling and provider failures.
- Lint, TypeScript and the Next.js production build passed. The full unit suite passed all 332 tests with two workers and a 60-second per-test timeout. The default parallel run timed out on one unrelated HTML minifier test. Next.js classified the contact route as static and the existing tools catalog as dynamic.
- Playwright in Edge passed responsive overflow checks at 390, 768 and 1,440 px, query presets, validation, character count, response recovery, duplicate-click prevention and the Axe audit.
- Wrangler 4.172.1 passed the deployment dry run and recognized the Email Service and rate-limit bindings. The Worker also bundled independently as an ES module, and its config matched the Wrangler JSON schema.
- Turnstile and email acceptance in automated tests are simulated. Production Siteverify and Gmail receipt remain pending.

## 9. Local setup

Run the focused Worker and validation tests without any credentials.

~~~powershell
npm.cmd test -- src/lib/contact/contact.test.ts workers/contact/index.test.ts
~~~

For browser QA, set these values for the dev server and the shell running the QA script. The test intercepts the widget script and contact endpoint and simulates recovery, duplicate prevention and acceptance.

~~~powershell
$env:NEXT_PUBLIC_CONTACT_API_URL = "https://contact.example.test/api/contact"
$env:NEXT_PUBLIC_TURNSTILE_SITE_KEY = "1x00000000000000000000AA"
npm.cmd run dev -- --hostname 127.0.0.1 --port 3100
~~~

In a second shell with the same public variables, run `node scripts/contact-qa.mjs`. Install Playwright Chromium with `npx.cmd playwright install chromium` first if needed.

For a local Worker rejection-path smoke test, use the visible Turnstile dummy site key above and set the ignored `workers/contact/.dev.vars` to the dummy `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` and `CONTACT_TO_EMAIL=recipient@example.com`. Run:

~~~powershell
npx.cmd wrangler@latest dev --config workers/contact/wrangler.json --local --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:3100 --var CONTACT_FROM_EMAIL:contact@example.com
~~~

Point the frontend at `http://127.0.0.1:8787/api/contact`. Access the frontend at the exact allowed origin. If testing with a direct HTTP request, supply an example `CF-Connecting-IP` such as `192.0.2.1` if the local runtime does not inject one. The dummy verifier returns `example.com` and omits the action, so the strict handler rejects it. Use the unit and browser tests for simulated acceptance. Keep remote bindings off. [Turnstile test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) · [Local Email Service simulation](https://developers.cloudflare.com/email-service/observability/local-development/sending/)

## 10. Cloudflare deployment

After manual approval, open the existing Worker in the correct Cloudflare account. Check the current Worker name, active version, compatibility date and flags, variables and secrets **by name**, existing bindings and triggers. Confirm that `EMAIL` matches the requested unrestricted send binding, the rate-limit namespace `41001` does not collide with another binding, the sender domain is onboarded, the recipient is verified and `workers.dev` is enabled. If the live Worker has additional bindings, restrictions or compatibility settings, reflect them in a reviewed config before upload. Keep the current active version ID for rollback.

From the repository root, dry-run the config, authenticate to the correct account, then upload a new version for review. `keep_vars` preserves dashboard variables. Wrangler preserves existing secrets. The version upload does not change traffic.

~~~powershell
npx.cmd wrangler@latest deploy --dry-run --config workers/contact/wrangler.json
npx.cmd wrangler@latest login
npx.cmd wrangler@latest versions upload --strict --config workers/contact/wrangler.json
~~~

Review the candidate version and its bindings in the dashboard. After approval, replace `<VERSION_ID>` with the uploaded version ID and activate it manually:

~~~powershell
npx.cmd wrangler@latest versions deploy "<VERSION_ID>@100%" --config workers/contact/wrangler.json
~~~

Set the two public values in the website build environment and rebuild/release the site via its existing hosting workflow. If a temporary Pages hostname is needed, add its exact HTTPS origin alongside the production origin in the Worker variable and authorize that hostname on the Managed widget. Remove the temporary entry when it retires. Keep localhost in local development only. If the website uses static Pages hosting for the whole repo, resolve the existing export constraints below before publishing. [Wrangler versions and deploy flags](https://developers.cloudflare.com/workers/wrangler/commands/workers/) · [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/)

## 11. Remaining manual configuration

Supply the public site key. Verify the live bindings, secrets by name and widget hostname authorization. Approve the Worker version and publish the website. On the actual production page, send one identifiable test inquiry, confirm the page reports acceptance, then check the verified Gmail inbox for the matching subject and body and confirm Reply-To. Cloudflare's Activity log can help diagnose a missing email. Record receipt before marking this work complete. Confirm privacy-inquiry ownership and retention practices as part of the existing policy review.

## 12. Known limitations

The Workers rate limiter counts per Cloudflare location and is approximate. Turnstile prevents reuse of the same token. A user can submit the same content intentionally with a new token, and a network timeout after provider acceptance can leave final status unknown. This design has no submission database or global idempotency store. [Workers rate limiting behavior](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)

The contact route and its transport support static output. The repository`s deployment configuration does not enable full-site static export. The unrelated `/tools` route still uses request-time search parameters, and Next.js `headers()` is unsupported in a static export. [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)

Production delivery and account configuration have not been independently verified. No AI-detector review was available.
