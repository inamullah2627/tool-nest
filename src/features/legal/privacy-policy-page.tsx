import { eligibleBuild } from "@/config/analytics-build";
import { PrivacyPreferencesButton } from "@/features/analytics/analytics-provider";
import Link from "next/link";
import {
  LegalPageLayout,
  type LegalSection,
} from "@/components/legal/legal-page-layout";
const sections: LegalSection[] = [
  {
    id: "privacy-introduction",
    title: "Introduction",
    content: (
      <>
        {" "}
        <p>
          Inam ullah operates <a href="https://spiffytool.com">SpiffyTool</a>{" "}
          from Pakistan as an individual, offering free tools and guides
          worldwide.
        </p>
      </>
    ),
  },
  {
    id: "privacy-tool-processing",
    title: "Tools and files",
    content: (
      <>
        {" "}
        <p>
          Our tools process text, code, metadata, dates, matrices, and selected files in
          your browser. We don’t send your inputs to a server for processing.
          Your browser still requests the files needed to load the site.
        </p>
        <p id="privacy-files">
          Image Compressor, Image Resizer, Image Cropper, PDF Merger, JPG to PDF,
          and PDF to JPG create previews and downloads on your device without
          uploading your files to SpiffyTool. If Image Compressor
          keeps the original image, it may still contain location data or other
          embedded details.
        </p>
        <p id="privacy-retention">
          Inputs and results generally stay in memory or temporary browser
          storage while you work. Downloads and anything you copy to your
          clipboard may remain on your device after you leave.
        </p>
      </>
    ),
  },
  {
    id: "privacy-storage",
    title: "Preferences and search",
    content: (
      <>
        {" "}
        <p>
          Your browser stores your theme and favorites until you change them or
          clear site data. Hosting and security services may also use cookies or
          browser storage.
        </p>
        <p id="privacy-recent">
          Recent tool history is off by default. You can enable it in the{" "}
          <Link href="/tools#recent-tool-history">Tools directory</Link> to
          remember up to eight tools in this browser. Clearing the list leaves
          history on. Turning it off clears the list and stops recording. When
          storage is accessible, we discard history saved before this option was
          introduced.
        </p>
        <p id="privacy-requests">
          Search terms, filters and some contact options can appear in web
          addresses. They may reach our hosting providers or remain in browser
          history and shared links. Please keep personal details out of
          searches.
        </p>
      </>
    ),
  },
  {
    id: "privacy-third-parties",
    title: "Optional Google Analytics and advertising status",
    content: (
      <>
        {" "}
        {eligibleBuild ? (
          <p>
            <strong>Google Analytics 4 is optional. Google AdSense is off.</strong>{" "}
            On spiffytool.com, visitors worldwide can choose to{" "}
            <strong>Reject analytics</strong> or <strong>Allow analytics</strong>.
            All tools and the contact form work either way. Google’s Analytics
            tag loads only after you agree and visit a page we measure.
          </p>
        ) : (
          <p>
            <strong>Google Analytics and Google AdSense are currently off.</strong>{" "}
            If we enable Google Analytics 4, visitors worldwide will have the
            choice to <strong>Reject analytics</strong> or{" "}
            <strong>Allow analytics</strong>. All tools and the contact form will
            work either way. Google’s tag will load only after you agree and visit
            a page we measure.
          </p>
        )}
        <p>
          We’ll use page views to understand how visitors move through the site
          and improve it. Opening a tool page can reveal an interest in its
          subject, but doesn’t tell us whether you completed a task.
        </p>
        <h3>Pages and information measured</h3>
        <p>
          We’ll measure the homepage, tools directory, active categories,
          available tools, published articles, About and legal pages. We’ll
          exclude Contact, Search, errors and unrecognized addresses.
        </p>
        <p>
          With your permission, we’ll send Google a standard page title and
          address without query strings or fragments. We may include the
          previous measured page or the site address of a recognized search or
          referral service, without its detailed path or search terms.
        </p>
        <p>
          Google’s tag may collect cookie and session identifiers, visit times,
          first visits, session activity, engagement time, browser and device
          details, language and screen size. Google receives your IP address and
          browser headers, which may identify the referring site. It may
          estimate your general location from your IP address. These details can
          distinguish your browser across visits.
        </p>
        <p>
          Our events exclude tool inputs and results, file names and contents,
          clipboard data, contact fields, names, email addresses, search terms,
          raw errors and our own user IDs. We’ve disabled advertising storage,
          advertising use and personalization, Google Signals, Enhanced
          Measurement, user-provided data collection and detailed location and
          device collection.
        </p>
        <h3>Cookies and consent</h3>
        <p>
          Your browser will save your choice locally for{" "}
          <strong>six calendar months</strong> from acceptance, rejection or
          withdrawal. Visits and opening Privacy Preferences won’t extend that
          period. After expiry, we’ll ask again and keep Analytics off until you
          agree. An expired choice may remain stored until replaced or cleared.
        </p>
        <p>
          With consent, Google’s tag can set two first-party cookies on
          spiffytool.com.
        </p>
        <ul>
          <li>
            <code>spiffytool_analytics_ga</code> distinguishes browsers across
            visits. Initial lifetime is 180 days.
          </li>
          <li>
            <code>spiffytool_analytics_ga_HMPYSCWGQ2</code> tracks session
            information for this Analytics stream. Initial lifetime is 180 days.
          </li>
        </ul>
        <p>
          The stream cookie’s expiry may move forward as you use the site. Your
          browser may remove cookies sooner. Cookie renewal never extends
          consent.
        </p>
        <h3>Changing your choice</h3>
        <p>
          {eligibleBuild ? "Open" : "Once Analytics is available, open"}{" "}
          <strong>Privacy Preferences</strong>{" "}
          in the footer or on this page to{" "}
          <strong>Withdraw analytics consent</strong> or allow Analytics after
          rejecting it. Your choice applies to tabs sharing site storage in the
          same browser profile. Other profiles and devices have separate
          choices.
        </p>
        <PrivacyPreferencesButton />
        <p>
          When we detect rejection, withdrawal or expiry, we’ll stop sending new
          events, disable measurement and try to delete accessible Analytics
          cookies. Closed pages can’t remove cookies, and suspended tabs may
          catch up only when they resume. We’ll check again on your next
          eligible visit.
        </p>
        <p>
          If storage is blocked, Analytics stops in the affected tab, but your
          change may not be saved or reach other tabs. An earlier choice may
          still apply elsewhere. Browser restrictions may prevent cookie
          removal. Clearing cookies and site data for spiffytool.com also
          removes saved preferences.
        </p>
        <p>
          Withdrawal can’t recall data already sent or erase Google’s existing
          records. Requests started before withdrawal may finish afterward or be
          retried following a connection problem.
        </p>
        <h3>Analytics retention</h3>
        <p>
          Google Analytics will retain individual events for{" "}
          <strong>two months</strong> and user-level data for{" "}
          <strong>14 months</strong>. New activity won’t restart the user
          retention period. Aggregate reports may remain available longer.
        </p>
        <p>
          Read{" "}
          <a href="https://policies.google.com/technologies/partner-sites">
            how Google uses information from partner sites
          </a>
          ,{" "}
          <a href="https://policies.google.com/privacy">
            Google’s Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://support.google.com/analytics/answer/7667196">
            Google’s Analytics retention guidance
          </a>
          .
        </p>
        <h3>Google AdSense</h3>
        <p>
          Google AdSense is not currently active on SpiffyTool. We don’t display
          ads. Allowing Analytics does not give consent to advertising.
        </p>
        <p>
          If we enable Google advertising, Google and other advertising vendors
          may use cookies or similar technologies to show ads based on your
          previous visits to SpiffyTool or other websites. Google may also use
          web beacons, IP addresses, and other identifiers to deliver ads and
          measure their performance.
        </p>
        <p>
          You can manage or turn off personalized ads in{" "}
          <a href="https://adssettings.google.com/partnerads">Google Ads Settings</a>.
          You can also use{" "}
          <a href="https://youradchoices.com/control">YourAdChoices</a> to opt
          out of interest-based advertising from participating vendors. We’ll
          update this policy if our advertising practices change.
        </p>
      </>
    ),
  },
  {
    id: "privacy-contact",
    title: "Contact and email",
    content: (
      <>
        {" "}
        <p>
          We use your name, email, inquiry type, subject, message and any
          selected tool to route and answer your inquiry. Please omit passwords,
          payment details and other sensitive information.
        </p>
        <p id="privacy-verification">
          Cloudflare Turnstile checks your browser and connection for automated
          activity. Our contact service sends your verification token and IP
          address to Turnstile and uses your IP address to limit repeated
          submissions.
        </p>
        <p>
          Cloudflare delivers form submissions to a monitored mailbox with your
          email as the reply address and forwards messages sent to our public
          address. Email providers process messages for delivery, storage and
          replies. We keep correspondence as long as reasonably necessary for
          responses, follow-up and applicable obligations.
        </p>
      </>
    ),
  },
  {
    id: "privacy-hosting",
    title: "Hosting and security",
    content: (
      <>
        {" "}
        <p>
          Cloudflare hosts, delivers and protects the site, processing IP
          addresses, requested addresses and related request details. Cloudflare
          may log requests, and logging is enabled for our contact service.
          Supported browsers may report connection failures to Cloudflare.
        </p>
        <p id="privacy-performance">
          Cloudflare Web Analytics is configured to be off. It previously
          collected performance data such as page-load times. Historical
          measurements may remain. We haven’t verified how long Cloudflare keeps
          these measurements or some diagnostic records.
        </p>
      </>
    ),
  },
  {
    id: "privacy-international",
    title: "International processing",
    content: (
      <>
        {" "}
        <p>
          Our hosting, security and email providers, and Google if you allow
          Analytics, may process information outside your country. Privacy
          protections vary by country. External sites have their own privacy
          practices.
        </p>
      </>
    ),
  },
  {
    id: "privacy-children",
    title: "Children’s privacy",
    content: (
      <>
        {" "}
        <p>
          SpiffyTool is for a general audience and has no general age check. We
          don’t specifically target children. Children should avoid entering
          personal details in searches or the contact form. Parents and
          guardians can contact us with concerns.
        </p>
      </>
    ),
  },
  {
    id: "privacy-rights",
    title: "Your rights and privacy inquiries",
    content: (
      <>
        {" "}
        <p>
          Depending on applicable law, you may request access, correction or
          deletion of personal information, including contact records, or
          exercise other privacy rights. We may need to verify your identity or
          authority to act. We may be unable to link browser-based Analytics
          records to your name or email.
        </p>
        <p id="privacy-contact-us">
          Use the{" "}
          <Link href="/contact?inquiry=privacy-concern">
            Privacy Concern form
          </Link>{" "}
          or email{" "}
          <a href="mailto:contact@spiffytool.com">contact@spiffytool.com</a>.
        </p>
        <p id="privacy-changes">
          We may update this policy as our services or data practices change.
        </p>
      </>
    ),
  },
];
export function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      document="/privacy-policy"
      title="Privacy Policy"
      label="LEGAL INFORMATION"
      description="How SpiffyTool handles tool inputs, browser preferences, visits, and contact inquiries."
      icon="shieldCheck"
      sections={sections}
      contactHeading="Privacy Inquiries"
      contactText="Use the contact form to send a privacy request."
      contactHref="/contact?inquiry=privacy-concern"
      relatedDocuments={[
        { title: "Terms & Conditions", href: "/terms-and-conditions" },
        { title: "Disclaimer", href: "/disclaimer" },
      ]}
    />
  );
}
