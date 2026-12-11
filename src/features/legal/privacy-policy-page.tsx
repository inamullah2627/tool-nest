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
        SpiffyTool is an individual project based in Pakistan. It offers free
        online utilities and educational guides to a worldwide audience. This
        policy covers tool inputs, browser preferences, website visits, and
        contact inquiries.
      </p>
    ),
  },
  {
    id: "privacy-tool-processing",
    title: "Browser-Based Tool Processing",
    content: (
      <p>
        The available tools process supported text, code, metadata, dates, and
        selected files in your browser. Some use background workers in the
        browser. SpiffyTool does not send these inputs to a server for tool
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
        Image Compressor and PDF Merger read selected files on your device. The
        tools generate previews and downloads in your browser. If Image
        Compressor keeps an original file, embedded details such as location
        metadata may remain. Downloads and copied content can stay on your
        device or clipboard until you remove them.
      </p>
    ),
  },
  {
    id: "privacy-storage",
    title: "Cookies and Browser Storage",
    content: (
      <p>
        SpiffyTool uses browser local storage for your theme and favorite tool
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
        message. For some inquiries you can also select a tool. When delivery is
        available, submitting the form sends those details and a verification
        token to a Cloudflare Worker. SpiffyTool uses the details to handle your
        inquiry and reply. Please leave out sensitive information we do not
        need.
      </p>
    ),
  },
  {
    id: "privacy-hosting",
    title: "Hosting and Security",
    content: (
      <p>
        SpiffyTool is built as a static site with Next.js and configured for
        Cloudflare Pages hosting. Serving and protecting the site involves
        processing request information such as IP addresses and requested URLs.
        The contact Worker uses the connecting IP address to limit repeated
        submissions.
      </p>
    ),
  },
  {
    id: "privacy-verification",
    title: "Turnstile and Email Delivery",
    content: (
      <p>
        When configured for contact delivery, Cloudflare Turnstile checks your
        browser and connection for automated activity. The Worker sends the
        token and your IP address to Turnstile for verification. It passes
        accepted inquiries to Cloudflare Email Service for delivery to the
        operator’s inbox and uses your email address as the reply address.
      </p>
    ),
  },
  {
    id: "privacy-retention",
    title: "Data Retention and Deletion",
    content: (
      <p>
        Tool inputs and results generally stay in temporary browser state. Saved
        preferences, downloads, and clipboard contents can last longer. The
        operator keeps contact records only as long as reasonably necessary to
        handle inquiries and meet applicable obligations. You can use the
        privacy contact option to ask about deleting contact records.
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
        You can manage stored preferences, downloads, and clipboard contents on
        your device. If you want to ask what contact information SpiffyTool
        holds about you, request a correction or deletion, or exercise a privacy
        right that applies to you, choose Privacy Concern on the contact form
        when delivery is available.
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
        Google Analytics and Google AdSense are planned. This policy will be
        updated before either is activated.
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
        When delivery is available, use the{" "}
        <Link href="/contact?inquiry=privacy-concern">
          Privacy Concern form
        </Link>{" "}
        to send a question or request. The operator intends to monitor privacy
        inquiries personally.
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
      contactText="Use the contact form when message delivery is available."
      contactHref="/contact?inquiry=privacy-concern"
      relatedDocuments={[
        { title: "Terms & Conditions", href: "/terms-and-conditions" },
        { title: "Disclaimer", href: "/disclaimer" },
      ]}
    />
  );
}
