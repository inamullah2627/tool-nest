import Link from "next/link";
import type { LegalSection } from "@/components/legal/legal-page-layout";
export const sections: LegalSection[] = [
  {
    id: "terms-introduction",
    title: "Scope and Access",
    content: (
      <p>
        SpiffyTool is an individual project based in Pakistan. These terms cover
        its free browser-based tools, public pages, and educational guides. You
        can use the current tools without registering or paying.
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
        result you need. SpiffyTool may update these terms as the service or
        applicable rules change.
      </p>
    ),
  },
  {
    id: "terms-third-parties",
    title: "Third-Party Services",
    content: (
      <p>
        SpiffyTool is configured to use Cloudflare Pages for hosting. When the
        contact form is configured for delivery, a Cloudflare Worker handles
        submissions, Turnstile checks for automated activity, and Cloudflare
        Email Service sends accepted inquiries. External websites and services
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
        compatibility, and availability can vary. Any limits on warranties or
        liability apply only to the extent permitted by applicable law.
        Mandatory consumer rights and remedies remain available.
      </p>
    ),
  },
  {
    id: "terms-contact",
    title: "Contact",
    content: (
      <p>
        Use the <Link href="/contact">Contact form</Link> for questions when
        message delivery is available.
      </p>
    ),
  },
];
