# Analytics privacy review and release decisions

**15 December 2026 · Private review for Inam ullah**

An AI-assisted technical and editorial review of the [policy draft](PRIVACY_POLICY_ANALYTICS_DRAFT.md), consent copy and existing evidence was performed. Independent qualified legal review has not been obtained. Owner authorization is a business decision and provides no legal certification.

At production commit `244857c`, Analytics and AdSense remain off. The pre-activation policy was published with a 15 December 2026 revision date. Technical QA is closed. The existing evidence warrants no further repetitive testing. Keep the [evidence journals](../qa/phase-2-live/evidence/) private.

The authorized worldwide opt-in covers page views. The [adapter](../src/lib/analytics/google-tag.ts) does not report successful tool actions. The journals cannot establish every automatic Google field or Google’s storage practices. The draft has no effective date and describes the period before activation.

## Confirmed production settings

The Google Analytics account uses USD and lists Pakistan as the country of business. Event data retention is 2 months and user data retention is 14 months. New activity does not reset user data retention.

- Enhanced Measurement, Google Signals, user-provided data collection and granular location and device data collection are off. Ads personalization is disabled in all 307 regions.
- Email redaction is active. URL query parameter redaction covers 18 configured keys. The internal traffic filter is in Testing.
- Google tag Version 3 was published successfully with a single Google Analytics destination. Automatic event detection and user-provided data capabilities are off. The cross-domain list is empty. Cookie overrides, consent overrides and automatic consent marking are disabled. Publishing the tag did not activate Analytics on SpiffyTool.
- Sharing for Google products and services, modelling contributions and business insights, and recommendations for your business is off. Technical support is on.
- SpiffyTool is operated by an individual owner, Inam ullah. The owner confirms entering their actual legal name under DPA Legal entities and configuring the DPA primary contact. The Data Processing Terms were accepted on December 14, 2026.

The production Cloudflare Worker `spiffytool-contact` has logs and persistent dashboard logging enabled, with 100% log sampling. Invocation logs, traces and Issues are disabled. No external telemetry destinations are configured. The sampling rate does not establish that every invocation produces a log. The settings do not establish logged fields or retention periods.

## Residual risk assessment

### R1 — Unidentified destination in the historical session

**Evidence.** In private journal `network-1797342141923.ndjson`, request 8 was an unidentified GET before withdrawal in capture-only mode. It was blocked without forwarding. It was separate from request 11. In `network-1797348381236.ndjson`, corrected browser and request records reconciled across both tabs. No unknown destination appeared during the complete live observation. The offline diagnostic controls deliberately introduced an unknown destination.

**Safeguards and limits.** The QA interception layer prevented delivery and recorded the attempt. It is absent from ordinary production browsing. The app limits where it starts measurement and which fields it supplies. These controls cannot identify the historic recipient or prove the request came from Analytics. The retained host token cannot establish origin, purpose or payload. Non-recurrence does not resolve attribution.

**Potential impact.** If a similar request reached an unintended service, it could expose connection details, timing, site origin or other request data to an undisclosed recipient. The record does not establish such a disclosure or allow a reliable estimate of likelihood.

**Technical recommendation.** Conditional acceptance recommended with attribution explicitly unresolved. Preserve both journals. If an unexplained destination recurs, investigate its origin, recipient and possible disclosure. Hold activation or suspend Analytics where appropriate while investigating, particularly if unintended delivery cannot be ruled out.

**R1 owner decision and rationale** — Inam ullah accepted R1 on 15 December 2026 with the safeguards and limits above. The attempt was blocked and did not recur in the corrected observation. Attribution remains unresolved. Preserve the journals and follow the investigation and suspension guidance above if it recurs.

### R2 — Earlier Google requests and later transport attempts

**Evidence.** In the forced-cancellation journal above, request 10 was held and cancelled before forwarding. About 0.32 seconds after withdrawal, request 11 attempted a test-stream page view to `www.google.com/g/collect` and was blocked. The sequence is consistent with a possible fallback or retry. It does not establish the cause or prove delivery.

In the final live journal, one test homepage view received HTTP 204. Both readiness and withdrawal showed no pending requests. The second tab’s loader was deliberately blocked before withdrawal. Both tabs subsequently showed withdrawal, disable flags and empty Analytics cookie inventories. No later attempt, including a blocked one, appeared during roughly 16 seconds of observation after withdrawal. The session ended with no unfinished requests.

**Safeguards and limits.** The app rechecks consent, stops dispatch, cancels pending initialization, sets the disable flag for a started tag, sends denial when initialized and attempts cookie removal. Saved decisions propagate through browser storage and tab notifications. A background tab can lag. Removing a script cannot unload code already executed or recall a request. The quiet ordinary case cannot establish what a browser or Google will do after network failure.

**Potential impact.** A delayed or repeated request could deliver previously prepared page context, identifiers and connection information after withdrawal. Its frequency and delivery under exceptional conditions are unknown. There is no guarantee of future network silence.

**Technical recommendation.** Conditional acceptance recommended provided the policy continues to explain that withdrawal stops new app events on detection, while previously initiated requests may still complete or be retried by the transport after a connection failure. Avoid promising immediate network silence or deletion of Google’s records.

**R2 owner decision and rationale** — Inam ullah accepted R2 on 15 December 2026 with the safeguards and limits above. Withdrawal controls stop new app events on detection. Earlier requests may still complete or be retried. Retain that disclosure and the limits on deletion in the policy.

## Approved consent banner

On 15 December 2026, owner Inam ullah authorized implementation of the concise pre-activation policy and approved the banner below. The later activation decision below leaves the approved banner unchanged.

> **Your privacy choices**
>
> We use optional Google Analytics cookies to understand how visitors use our website and improve SpiffyTool. You can use all our tools without accepting analytics.
>
> You can change your choice anytime in Privacy Preferences.
>
> [Privacy Policy](/privacy-policy)
>
> **Reject analytics** · **Allow analytics**

## Consent and cookie evidence

| Item | Evidence and publication requirement |
| --- | --- |
| Choice record | [Consent logic](../src/lib/analytics/consent.ts) stores a version, decision and two timestamps. Six UTC calendar months, shortened to the last valid day where needed. Expiry invalidates the choice without guaranteeing physical removal. Missing, unreadable or invalid permission cannot start measurement. |
| Cookie pair | The policy lists expected production names. The test pair used host-only scope on spiffytool.com, root path, Secure and SameSite=Lax. Both start at 15,552,000 seconds. These are first-party cookies set by Google’s tag. |
| Renewal | The [accepted Phase 2E record](MONETIZATION_PRIVACY_CHECKLIST.md) documents stable base expiry and stream expiry advances around transitions despite cookie_update being false. The idle control showed neither advancing. The precise trigger remains unknown. Avoid promising a fixed maximum or equating 180 days with six months. |
| Cleanup | The adapter targets its base and current stream plus unprefixed fallbacks `_ga` and `_ga_HMPYSCWGQ2` at root with host and domain variants. Fallbacks are cleanup targets, not two additional observed cookies. Storage failures can leave a previous choice in other tabs. A stopped adapter may need a fresh page before restarting. |

## Preliminary international data-transfer assessment — December 15, 2026

An individual in Pakistan operates SpiffyTool primarily for US users. The site is accessible worldwide. These facts alone do not rule out the application of the [EU GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) or the UK GDPR. The assessment must consider which users the service targets and whether it monitors their behaviour.

The owner accepted Google’s Data Processing Terms on December 14, 2026. Google provides [international transfer mechanisms and contractual safeguards](https://business.safety.google/adsdatatransfers/) for its advertising and analytics products. Which mechanisms apply to SpiffyTool, whether the contracts cover the relevant transfers and whether a transfer risk assessment is required remain unconfirmed. Independent qualified legal review has not been obtained.

Explicit opt-in, data minimization, advertising restrictions and withdrawal safeguards reduce privacy risks. They do not establish transfer compliance. Technical readiness is complete and no additional application code changes have been identified. The owner’s conditional activation authorization is not yet fully satisfied.

## Activation decision and remaining checks

On 15 December 2026, Inam ullah authorized production GA4 activation subject to completion of applicable privacy requirements. This covers optional page views only on https://spiffytool.com with Basic Consent Mode v2, explicit opt-in before initialization and all advertising consent denied. AdSense remains off. This preparation does not deploy or enable anything.

- **DPA and activation readiness.** No outstanding mandatory dashboard step has been identified. [Google’s contact requirements](https://support.google.com/analytics/answer/3379636?hl=en) call for officer and representative details only where applicable. Completed fields do not establish legal compliance. Independent qualified legal review has not been obtained. Whether international data-transfer requirements apply remains unverified. Before activation, assess applicability under the relevant law and [accepted processing terms](https://business.safety.google/adsprocessorterms/) and meet any applicable obligations. Until then, the owner’s privacy condition remains open. No specific unmet transfer obligation has been established.
- **User Data Collection Acknowledgement.** This remains pending because no mandatory requirement was established for the intended basic GA4 page views. [Google’s web setup instructions](https://support.google.com/analytics/answer/9304153?hl=en) do not list it. Google [expressly requires it for offline event or user data uploads](https://support.google.com/analytics/answer/14243300?hl=en). Neither is in scope. If a mandatory prompt appears, resolve it truthfully before proceeding. Visitor consent remains required.
- **Release.** Publish the active notice and consent-enabled build together after the applicable checks above. Keep the policy revision date accurate if publication moves to another day. Verify the deployed notice and controls without repeating live QA. Disabling Analytics and rebuilding restores the inactive notice.
