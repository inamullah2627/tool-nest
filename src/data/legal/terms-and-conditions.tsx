import Link from "next/link";
import type { LegalSection } from "@/components/legal/legal-page-layout";
export const sections: LegalSection[] = [
  {
    id: "terms-introduction",
    title: "Scope and Access",
    content: (
      <p>
        Inam ullah operates SpiffyTool (https://spiffytool.com) as an
        individual based in Pakistan. These terms cover its
        browser-based tools, public pages, and educational guides. Access is
        free and requires no account.
      </p>
    ),
  },
  {
    id: "terms-permitted-use",
    title: "Permitted Use",
    content: (
      <p>
        Use SpiffyTool for lawful tasks and respect the rights of others. Use
        the contact form for genuine inquiries, feedback, or privacy concerns.
      </p>
    ),
  },
  {
    id: "terms-prohibited-activities",
    title: "Prohibited Activities",
    content: (
      <p>
        Do not attempt unauthorized access, interfere with the website or other
        users, distribute malicious code, send spam, harass others, impersonate
        anyone, or use the service to violate someone’s rights.
      </p>
    ),
  },
  {
    id: "terms-user-responsibilities",
    title: "User Responsibilities",
    content: (
      <p>
        Use material you have permission to process. Check supported formats and
        limits, keep original files where appropriate, and review results before
        publishing, sharing, or relying on them.
      </p>
    ),
  },
  {
    id: "terms-user-content",
    title: "Your Content and Files",
    content: (
      <p>
        You retain your rights in the content and files you process locally.
        SpiffyTool claims no ownership of those inputs. Your rights to use an
        output depend on the underlying material and applicable law.
      </p>
    ),
  },
  {
    id: "terms-intellectual-property",
    title: "Website Content and Licenses",
    content: (
      <p>
        The website’s branding, content, and software belong to their respective
        rights holders. Third-party software and open-source libraries are
        governed by their own licenses.
      </p>
    ),
  },
  {
    id: "terms-tool-results",
    title: "Tool Output and Accuracy",
    content: (
      <p>
        Results depend on your inputs, settings, supported formats, and browser.
        Check generated code and metadata, inspect downloaded files, and verify
        important dates with the relevant authority. See the{" "}
        <Link href="/disclaimer">Disclaimer</Link> for tool-specific limits.
      </p>
    ),
  },
  {
    id: "terms-availability",
    title: "Service Availability and Changes",
    content: (
      <p>
        Tools can be updated, interrupted, or discontinued. Save a copy of any
        result you need.
      </p>
    ),
  },
  {
    id: "terms-third-parties",
    title: "Third-Party Services",
    content: (
      <p>
        SpiffyTool uses Cloudflare Pages for hosting. A Cloudflare Worker handles
        submissions, Turnstile checks for automated activity, and Cloudflare
        Email Sending delivers accepted inquiries. Cloudflare Email Routing
        forwards mail sent to the public contact address. External websites and services
        may have their own terms and privacy practices. See the{" "}
        <Link href="/privacy-policy">Privacy Policy</Link> for details about
        data handling.
      </p>
    ),
  },
  {
    id: "terms-warranties",
    title: "Warranties and Liability",
    content: (
      <p>
        SpiffyTool offers general-purpose tools and guides. Their accuracy,
        compatibility, and availability can vary. Where permitted by law, the
        operator limits liability for indirect or consequential losses arising
        from use of the site or reliance on tool results. Mandatory consumer
        rights, remedies, and any liability that the law protects from exclusion
        or limitation remain in effect.
      </p>
    ),
  },
  {
    id: "terms-governing-law",
    title: "Governing Law and Disputes",
    content: (
      <p>
        The laws of Pakistan govern these terms, subject to applicable mandatory
        consumer protections and other rights you cannot waive. If a dispute
        arises, you are encouraged to contact the operator first so we can try
        to resolve it directly. You remain free to pursue any remedies
        available under applicable law.
      </p>
    ),
  },
  {
    id: "terms-changes",
    title: "Changes to These Terms",
    content: (
      <p>
        SpiffyTool may revise these terms when the service or applicable rules
        change. Revisions will appear on this page with an updated date.
      </p>
    ),
  },
  {
    id: "terms-contact",
    title: "Contact",
    content: (
      <p>
        Use the <Link href="/contact">Contact form</Link> or email{" "}
        <a href="mailto:contact@spiffytool.com">contact@spiffytool.com</a> for questions about these terms.
      </p>
    ),
  },
];
