# Proposed analytics privacy disclosure

SpiffyTool keeps Google Analytics and AdSense inactive. The live Privacy Policy
continues to describe that status. This draft is for review before any policy
revision or activation.

## Draft for an approved analytics release

With your permission, SpiffyTool would use Google Analytics to understand which
pages and tools visitors use and which tool actions succeed. This helps us
decide where to improve the site. You could allow or reject analytics. Either
choice would leave the tools and contact form available. SpiffyTool would
remember your decision in this browser for six calendar months using a
first-party local-storage entry with your choice, the time you made it, its
expiry and a format version. Visiting again, using a tool or opening Privacy
Preferences would never extend those six months. Only a new choice starts a
new period.

Only after you allow analytics would your browser connect to Google for
measurement. Google would use first-party cookies to distinguish visits and
sessions. Both cookies initially last 180 days. We ask Google to keep the
base cookie's expiry fixed. Google tag activity may extend the GA4 stream
cookie's expiry. Neither cookie determines how long your permission lasts.

When your choice expires, we would ask again. On expiry or withdrawal,
SpiffyTool aims to stop tracking and would stop sending new events as soon as
it detects the change. It would try to delete its analytics cookies then.
A closed browser cannot run this cleanup. A suspended tab may have to wait
until it resumes. On your next eligible visit, the site would check your
choice and remove accessible stale cookies before starting analytics.

**Editorial review before publication.** Describe the actual automatic and manual data Google receives,
including approved page context, cookie and session identifiers and any retained
device or network information. Link to Google's description of its processing.
[Google's explanation of partner-site processing](https://policies.google.com/technologies/partner-sites)

The proposed events exclude tool input and output, uploaded files, filenames,
clipboard data, contact details, search terms, raw queries, fragments, unknown paths, raw errors, names, email addresses and user IDs.
Contact and Search are outside the measured route set. Verify those exclusions
on automatic as well as explicit events before making this statement public.
Google Analytics event-level retention is configured for two months and
user-level retention for fourteen months, with no reset on new activity.
Google's retention settings for user- and event-level records can differ from
the availability of aggregate reports.
[Google Analytics retention](https://support.google.com/analytics/answer/7667196)

You could withdraw consent through **Privacy Preferences** in the footer or on
this page. The site would stop sending new analytics events and remove the
analytics cookies it can access. Withdrawal would apply going forward. Use the
Privacy Policy's existing contact channel for access, correction or deletion
requests and other applicable privacy rights. Before publication, confirm the
operator's Google data processing terms, relevant transfer mechanisms and what
to disclose about Google processing outside a visitor's country.

## Implementation and launch review

- The consent record contains no visitor ID. The Google adapter is gated by
  release mode, the explicit flag, exact browser origin, consent and measured
  route. Production stays inactive. Version 2 checks the decision time and exact UTC calendar deadline. Older records require a fresh choice.
- The app stops dispatch, sets the Google disable flag and cancels its pending
  initialization on denial or entry to an excluded route. It does not
  automatically reload the document. Once stopped, an existing adapter stays
  stopped until a fresh document. A failed storage write stops tracking locally,
  but cannot durably store the withdrawal for later documents or other tabs.
- The loader passes safe page context and uses no-referrer for its own script
  request. GA4 can still generate automatic events and collect default fields.
  Validate its own requests during load, SPA navigation, withdrawal, exit and
  back/forward cache restoration. The observed test pair used the configured prefix, host-only scope on
  spiffytool.com, root path, Secure and SameSite=Lax. Expected production names
  are `spiffytool_analytics_ga` and `spiffytool_analytics_ga_HMPYSCWGQ2`.
  Only the owned base and active stream, including known unprefixed fallbacks,
  are cleanup targets. Browser policy can prevent deletion. No further
  cookie category or custom identifier is approved.
- For attribution, the adapter keeps only origin values from a small list of
  known search and referral sites. Paths, queries, fragments, credentials and
  unknown sources are omitted. Google documents use of search engine hosts and
  query parameters in organic classification. Test organic, referral and direct
  traffic on a test property, including whether an empty referrer suppresses
  browser fallback. Omitting unknown sources can reduce referral visibility.
  Search Console remains the source for search-query and indexing reporting.
  [GA4 traffic-source processing](https://support.google.com/analytics/answer/11242841)
- Direct access to excluded routes does not initialize the tag. Leaving a
  measured route disables the adapter at navigation synchronization. A running
  third-party script cannot be unloaded by removing its element. If measurements
  leak during client transitions, require a clean document before entering
  sensitive routes or reduce analytics coverage. Review unsaved tool work
  before choosing a document boundary. Keep analytics off while unresolved.
- Confirm the supplied GA4 configuration against the property, including
  retention, redaction, automatic consent marking, advertising settings and the
  pending User Data Collection Acknowledgement. Verify real tag traffic using a
  separately approved test property and synthetic data.
