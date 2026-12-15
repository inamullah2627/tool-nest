# Privacy checklist before enabling Analytics or AdSense

- Inventory the exact tags, events, identifiers, cookies, device storage, recipients, purposes, retention settings, and enabled features. Update the Privacy Policy and consent disclosures before activating any integration.
- Prevent personal information from entering analytics events. Exclude contact fields, search terms or identifying query strings, tool inputs, uploaded files, generated results, and clipboard data. Inspect automatic page views, event parameters, referrers, and the actual network payloads.
- Review applicable device-storage and consent requirements for the current history preference and for each future analytics or advertising purpose. Confirm regional defaults and test page load, opt-in, rejection, withdrawal, and stored choices.
- Disclose Google and other actual advertising vendors, purposes, ad storage and identifiers, and the available choices. Verify the behavior of personalized, non-personalized, and restricted ad modes separately.
- Verify current Google publisher CMP requirements and applicable regional privacy rules before launch. Confirm controller and processor roles, rights and request handling, transfer arrangements, and sale, sharing, or targeted-advertising opt-outs and preference signals where applicable.
- Reassess the actual audience, children’s privacy obligations, and age-related ad and measurement settings before introducing tracking.
- Provide accessible privacy controls and a way to revisit choices. Test on the production apex and confirm preview environments retain indexing protections.
- Recheck current provider policies before activation. This checklist is an internal planning aid. Approval and applicable legal obligations depend on the deployed implementation and the operator’s circumstances.

## Legal publication and operational privacy

### Approved decisions and implemented behavior

- Inam ullah operates SpiffyTool individually from Pakistan for a worldwide audience. The public address is contact@spiffytool.com. Users can also choose Privacy Concern on the contact form.
- The approved retention decision is to keep contact records only as long as reasonably necessary to handle inquiries, follow up, and meet applicable obligations. Branded outbound SMTP remains deferred until after launch.
- The owner deployed the Cloudflare Configuration Rule **Disable Real User Monitoring** with the expression `(http.host eq "spiffytool.com")` and the action **Disable Real User Monitoring**. Fresh desktop and mobile browser checks found no performance beacon, `data-cf-beacon` attribute, or RUM requests on the sampled apex homepage, Contact page, and Privacy Policy. The hosted preview homepage also showed no beacon traffic. Network Error Logging remains enabled, and both `NEL` and `Report-To` headers were present. Geographic coverage and historical performance data retention remain unverified. See [Cloudflare RUM settings](https://developers.cloudflare.com/rules/configuration-rules/settings/#disable-real-user-monitoring-rum).
- The production Turnstile widget loaded on desktop and mobile. The owner successfully completed a production challenge in an interactive browser. A previous preview challenge request returned HTTP 400, and a preview hostname authorization issue remains unconfirmed.
- Google Analytics and Google AdSense remain inactive.
- The owner confirmed HTTP Request Logging is available, Network Error Logging and persistent Worker logs are enabled, and Worker invocation logs and traces are disabled. Email Sending and Email Routing are enabled. Email Preview and catch-all routing are disabled. The owner previously verified incoming branded email and contact form delivery after routing activation.
- The previous provider review identified seven days for Workers Free logs and approximately seven days for the former Email Preview feature. The effect of disabling previews on existing records remains unverified. The HTTP request and email analytics dashboards each offer a 30-day query range. Cloudflare currently documents seven days of included retention for Free Observability. Confirm actual retention for each service and plan, including mailbox records and backups. See [Cloudflare Observability pricing](https://developers.cloudflare.com/observability/pricing/).

### Proposed privacy request procedure for owner adoption

- Monitor incoming mail to contact@spiffytool.com and submissions categorized as Privacy Concern. Record the date, nature, and status of each request in a restricted record.
- Verify identity or authority to act when reasonably necessary. Ask only for information needed to resolve the request and avoid collecting unnecessary sensitive information.
- Determine the applicable access, correction, deletion, or other privacy rights, exceptions, and response deadlines. Identify relevant mailbox records and any information held by providers, and determine which records the operator can access or manage.
- Respond securely within applicable legal deadlines and record the outcome. Protect the private destination Gmail address in correspondence, including sender and reply-to details. Branded outbound SMTP is deferred, so confirm a reply method that protects the private address before using it. Resolve any channel limitation in time to meet the applicable deadline.
- Keep the request record and related correspondence only for as long as reasonably necessary for the request, follow-up, and applicable obligations. Periodically review records for deletion.

### Owner review and publication

- Ask qualified counsel to assess address, telephone and other operator disclosures, applicable privacy rights and deadlines, international processing, child privacy, and any required notices. Review how the terms are presented and whether the governing-law and liability language fits applicable consumer protections.
- Review privacy, regional consent, and storage requirements before activating analytics or ads. The checklist above applies before either integration goes live.
- The owner approved all three legal documents on December 12, 2026 and confirmed December 12, 2026 as their intended public effective date. The approved configuration in `src/config/legal-publication.ts` records all three dates. The last-updated date remains December 12, 2026. Qualified legal review remains outstanding.
- If production publication moves beyond December 12, correct all three effective dates before publication. Verify the displayed dates and absence of draft notices in preview. Preview retains noindex and a 29-URL sitemap. At the separately approved release cutover, the release build includes the three legal URLs in its 32-URL sitemap and makes them eligible for indexing on the apex. Verify canonical URLs, robots metadata, and Pages alias protection before and after the approved rollout.

## Analytics Phase 1 review

The consent infrastructure defaults off. Keep Analytics and AdSense inactive
until the policy revision and real-tag verification receive approval. The
[proposed disclosure and launch review](ANALYTICS_PRIVACY_POLICY_PROPOSAL.md)
records what to verify about automatic events, routes, attribution, cookie
cleanup, withdrawal and Google processing. The current Terms and Disclaimer
do not require analytics language for this disabled release.

## Phase 2E controlled renewal

- Keep production disabled. Approval covers the observed stream renewal only.
  Keep cookie_update false globally and per stream, initial lifetime 15,552,000
  seconds, host-only root scope, Secure and SameSite=Lax. Investigate any base
  renewal, new name, identifier or scope change. Stream renewal alone is
  allowed and must never move the six-calendar-month consent deadline.
- Compare the three private journals ending 3809347, 5126413 and 5745428.
  The first two show stream expiry advances around document transitions
  with stable base expiry. The idle control shows neither advancing.
  The writer and trigger remain unknown. No supported fix established a
  fixed stream expiry. Keep strict checks on the deterministic offline stub.
- Verify explicit opt-in, rejection, expiry and withdrawal across tabs,
  including missed timers, return visits, unavailable storage and preserved
  tool work. Deletion requires a running document and accessible cookies.
  Observe attempts and cookie recreation even when the broker blocks traffic.
  Any unresolved post-expiry Google activity blocks activation.
- Reconfirm Google retention separately (events two months, users fourteen
  months, reset off), review automatic fields against the proposed exclusions,
  and obtain qualified privacy review and separate publication and launch
  decisions. No advertising or additional identifiers are approved.
