import Link from "next/link";
import {
  LegalPageLayout,
  type LegalSection,
} from "@/components/legal/legal-page-layout";
const sections: LegalSection[] = [
  {
    id: "privacy-introduction",
    title: "Introduction and Scope",
    content: (
      <p>
        Inam ullah operates SpiffyTool (https://spiffytool.com) as an
        individual based in Pakistan. SpiffyTool offers free tools and
        guides worldwide. This policy covers tool inputs, browser preferences,
        website visits, and contact inquiries.
      </p>
    ),
  },
  {
    id: "privacy-tool-processing",
    title: "Browser-Based Tool Processing",
    content: (
      <p>
        The available tools process supported text, code, metadata, dates, and
        selected files in your browser. Some use Web Workers to process data in the background. SpiffyTool does not send these inputs to a server for tool
        processing. Your browser still requests the pages, fonts, scripts, and
        other assets it needs to load the site and tools.
      </p>
    ),
  },
  {
    id: "privacy-files",
    title: "Selected Files and Generated Results",
    content: (
      <p>
        Image Compressor and PDF Merger read selected files on your device.
        Selecting a file gives the browser access to it for local processing
        without uploading it to SpiffyTool. The tools generate previews and
        downloads in your browser. An original image kept by Image Compressor
        can retain embedded information such as location metadata. Your
        browser manages downloads. Copy buttons place results on your device
        clipboard. Saved files and clipboard history can persist according to
        your browser and device settings.
      </p>
    ),
  },
  {
    id: "privacy-storage",
    title: "Cookies and Browser Storage",
    content: (
      <p>
        SpiffyTool uses browser local storage (localStorage) for your theme and favorite tool
        IDs. You can change your theme, remove favorites, or clear the site’s
        stored data in your browser. Preferences can persist between visits
        until cleared. Hosting and security features may use cookies or other
        browser storage depending on their configuration.
      </p>
    ),
  },
  {
    id: "privacy-recent",
    title: "Optional Recently Used Tools",
    content: (
      <p>
        History is off by default. You can turn it on in the{" "}
        <Link href="/tools#recent-tool-history">Tools directory</Link> to
        remember up to eight tools in this browser. It saves tool IDs only.
        Clear history to empty the list while keeping the feature on. Turning it
        off clears the list and stops recording. Older history saved before this
        choice was introduced is discarded when browser storage is available.
      </p>
    ),
  },
  {
    id: "privacy-requests",
    title: "Website Requests and Site Search",
    content: (
      <p>
        Search terms, filters, and some contact links can appear in URL
        parameters. These URLs can be included in requests to the site and can
        remain in browser history or links you share. Avoid putting personal or
        sensitive information into search queries.
      </p>
    ),
  },
  {
    id: "privacy-contact",
    title: "Contact Form Information",
    content: (
      <p>
        The form asks for your name, email address, inquiry type, subject, and
        message. You can also select a related tool for some inquiries. Your
        name and email help us identify the correspondence and reply. The
        inquiry type and subject help us triage it. Your message and any related
        tool give us context. Leave out passwords, payment information, medical
        information, and other unnecessary sensitive personal data.
      </p>
    ),
  },
  {
    id: "privacy-hosting",
    title: "Hosting and Security",
    content: (
      <p>
        Cloudflare provides Pages hosting, DNS, and a content delivery network
        (CDN). Serving and protecting the site involves processing request
        information such as IP addresses and requested URLs. Cloudflare offers
        HTTP request logging for troubleshooting and security. Network Error
        Logging can report connection failures and related request details from
        supported browsers. Persistent Worker logging is enabled for
        operational and security diagnostics. The contact Worker uses the
        connecting IP address to limit repeated submissions.
      </p>
    ),
  },
  {
    id: "privacy-performance",
    title: "Cloudflare Performance Monitoring",
    content: (
      <p>
        The live homepage can load a Cloudflare Real User Monitoring beacon.
        It collects browser performance measurements, such as page load
        timings, and sends them to Cloudflare for processing. Availability may
        vary by visit. See{" "}
        <a href="https://developers.cloudflare.com/web-analytics/get-started/rum-beacon/">
          Cloudflare&rsquo;s description of the performance beacon
        </a>{" "}
        for the types of information it can collect.
      </p>
    ),
  },
  {
    id: "privacy-verification",
    title: "Turnstile and Email Delivery",
    content: (
      <p>
        Cloudflare Turnstile checks your browser and connection for automated
        activity. When you submit the form, a Cloudflare Worker receives the
        form details and sends the verification token and your IP address to
        Turnstile for verification. Cloudflare Email Sending delivers accepted
        inquiries to a monitored mailbox using your email address as the reply
        address. Cloudflare Email Routing forwards mail sent to our public
        address. Email service providers process correspondence for delivery,
        storage, and replies.
      </p>
    ),
  },
  {
    id: "privacy-retention",
    title: "Data Retention and Deletion",
    content: (
      <p>
        Tool inputs and results generally stay in browser memory or temporary
        browser state while you work. Preferences, downloads, and clipboard
        history can persist separately. We keep contact records only as long as
        reasonably necessary to handle inquiries, follow up, and meet applicable
        obligations. Infrastructure and email providers retain records according
        to the service, settings, and applicable obligations. Email Preview is
        currently disabled.
      </p>
    ),
  },
  {
    id: "privacy-international",
    title: "International Processing",
    content: (
      <p>
        SpiffyTool is available worldwide. The operator is in Pakistan, and
        hosting, security, and mail providers may process information in other
        countries. Privacy rights and protections depend on the laws that
        apply to your request.
      </p>
    ),
  },
  {
    id: "privacy-children",
    title: "Children’s Privacy",
    content: (
      <p>
        SpiffyTool is intended for a general audience and is not specifically
        directed at children. The tools are available without a general age
        gate. Children should avoid sending personal details through the contact
        form or entering them in site search. A parent or guardian can use the
        privacy contact option to raise a concern about a child’s information.
      </p>
    ),
  },
  {
    id: "privacy-rights",
    title: "Privacy Choices and Applicable Rights",
    content: (
      <p>
        You can manage stored preferences, downloads, and clipboard contents
        on your device. You can also ask for access to your contact information,
        request a correction or deletion, or exercise another privacy right
        that applies to you. We may request information reasonably needed to
        verify your identity or authority to act for someone else. Applicable
        law determines the rights, exceptions, and obligations for each request.
      </p>
    ),
  },
  {
    id: "privacy-third-parties",
    title: "Third-Party Services and Links",
    content: (
      <p>
        Cloudflare provides the hosting and contact services described above.
        Fonts are bundled when the site is built, and bundled libraries support
        local processing. External websites have their own privacy practices.
        SpiffyTool currently uses neither Google Analytics nor Google AdSense.
        Before enabling analytics or advertising, we will review privacy and
        consent requirements and update this policy as needed.
      </p>
    ),
  },
  {
    id: "privacy-changes",
    title: "Policy Changes",
    content: (
      <p>
        SpiffyTool may update this policy when its tools, services, or data
        practices change.
      </p>
    ),
  },
  {
    id: "privacy-contact-us",
    title: "Privacy Inquiries",
    content: (
      <p>
        Use the{" "}
        <Link href="/contact?inquiry=privacy-concern">Privacy Concern form</Link>
        {" "}or email <a href="mailto:contact@spiffytool.com">contact@spiffytool.com</a> to send a
        question or request. Include enough detail for the operator to identify
        your inquiry.
      </p>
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
