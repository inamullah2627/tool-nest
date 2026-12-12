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
- Keep contact records for as long as reasonably necessary to handle the inquiry, follow up, and satisfy applicable obligations. The owner monitors both request channels, verifies identity or authority as needed, assesses applicable rights and exceptions, and records the outcome. Review retained correspondence periodically. Branded outbound SMTP is deferred.
- The owner confirmed Pages Web Analytics and zone Real User Monitoring are disabled, and no configured hostname was visible in account Web Analytics. The owner HTML check found no beacon markers, but a December 12, 2026 Edge session against the live apex saw beacon markers in the homepage response and two beacon-related requests. The response also carried the NEL header. The source of beacon injection, geographic coverage, retention and consent requirements still need owner review before final publication. See [Cloudflare RUM documentation](https://developers.cloudflare.com/web-analytics/get-started/rum-beacon/).
- The owner confirmed HTTP Request Logging is available, Network Error Logging and persistent Worker logs are enabled, and Worker invocation logs and traces are disabled. Email Sending and Email Routing are enabled. Email Preview and catch-all routing are disabled. The owner previously verified incoming branded email and contact form delivery after routing activation.
- The previous provider review identified seven days for Workers Free logs and approximately seven days for the former Email Preview feature. The effect of disabling previews on existing records remains unverified. The HTTP request and email analytics dashboards each offer a 30-day query range. Cloudflare currently documents seven days of included retention for Free Observability. Confirm actual retention for each service and plan, including mailbox records and backups. See [Cloudflare Observability pricing](https://developers.cloudflare.com/observability/pricing/).

### Owner review and publication

- Ask qualified counsel to assess address, telephone and other operator disclosures, applicable privacy rights and deadlines, international processing, child privacy, and any required notices. Review how the terms are presented and whether the governing-law and liability language fits applicable consumer protections.
- Review privacy, regional consent, and storage requirements before activating analytics or ads. The checklist above applies before either integration goes live.
- After explicit publication approval, set the actual effective date for each pathname in the approved branch of `publicationStatus()` in `src/config/legal-publication.ts`. Update `legalLastUpdatedDate` if the text changes. Build in preview first and verify the dates and removal of the draft notice. Preview retains noindex and a 29-URL sitemap. At the separately approved release cutover, the release build includes all three legal URLs in its 32-URL sitemap and makes them indexable on the apex. Verify canonical URLs, robots metadata, and Pages alias protection before and after the approved rollout.
