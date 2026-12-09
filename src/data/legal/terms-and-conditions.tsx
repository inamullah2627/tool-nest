import type { IconName } from "@/components/design/icon";
import type { LegalSection } from "@/components/legal/legal-page-layout";

export const termsHighlights: Array<{
  icon: IconName;
  title: string;
  description: string;
}> = [
  {
    icon: "unlock",
    title: "Free Access",
    description: "Use the current tools without registration or payment.",
  },
  {
    icon: "shieldCheck",
    title: "Responsible Use",
    description: "Use SpiffyTool lawfully and responsibly.",
  },
  {
    icon: "copyright",
    title: "Intellectual Property",
    description: "Respect applicable intellectual property rights.",
  },
  {
    icon: "globe",
    title: "Service Availability",
    description: "Tools and features may change as the platform evolves.",
  },
];

export const termsSections: LegalSection[] = [
  {
    id: "terms-introduction",
    title: "Introduction and Scope",
    content: (
      <>
        <p>
          SpiffyTool provides browser-based utilities, public information pages,
          and educational guides for an international audience. These draft
          Terms &amp; Conditions cover access to those pages and use of the
          tools. The individual operator identified for this draft is Inam
          Ullah, based in Pakistan. The operator’s legal identity still needs
          final confirmation.
        </p>
        <p>
          The <a href="/privacy-policy">Privacy Policy draft</a> explains how
          SpiffyTool handles information. The{" "}
          <a href="/disclaimer">Disclaimer draft</a> covers limitations of the
          tools and educational content. These terms are pending legal review
          and approval.
        </p>
      </>
    ),
  },
  {
    id: "terms-acceptance",
    title: "Acceptance of Terms",
    content: (
      <>
        <p>
          Visitors can read public pages or use the tools without creating an
          account. The current site has no checkbox or other explicit acceptance
          step. The final terms need to explain how they apply to each type of
          use and how acceptance is established where required.
        </p>
        <p>
          Future features may have additional terms. Any required notice or
          acceptance process, including for revised terms, will need legal
          review before it is used.
        </p>
      </>
    ),
  },
  {
    id: "terms-eligibility",
    title: "Eligibility and General Access",
    content: (
      <>
        <p>
          SpiffyTool is designed to make its general-purpose tools available
          without a general age gate. Access to a tool is separate from legal
          capacity to enter an agreement and from the handling of children’s
          personal information. Any future contact or account features need
          their own review, including whether parental involvement is required.
        </p>
      </>
    ),
  },
  {
    id: "terms-services",
    title: "Description of Services",
    content: (
      <>
        <p>
          Available tools cover developer utilities for JSON, HTML, and CSS,
          text processing, SEO metadata and slug generation, image compression,
          PDF merging, and date calculations. Supported formats, limits, and
          features may change. Catalog entries marked Coming Soon describe
          planned features whose availability and release timing remain open.
        </p>
      </>
    ),
  },
  {
    id: "terms-free-access",
    title: "Free Access and Registration",
    content: (
      <>
        <p>
          The current tools require neither registration nor payment. File
          formats, input sizes, and browser capabilities can affect what you can
          process. If paid features are introduced, prices and any applicable
          payment terms would need to be disclosed before users choose to pay.
        </p>
      </>
    ),
  },
  {
    id: "terms-permitted-use",
    title: "Acceptable Use",
    content: (
      <>
        <p>
          Use SpiffyTool lawfully and respect the rights of others. You can use
          developer tools to format or validate source code and for ordinary
          development work.
        </p>
        <p>
          <span id="terms-prohibited-activities">
            Do not attempt unauthorized access, exploit vulnerabilities without
            authorization, disrupt access for others, or use the service to
            deliver malicious code or cause harm. Do not unlawfully distribute
            content you process or generate. If communication features become
            available, use them for legitimate inquiries and avoid spam,
            harassment, or impersonation.
          </span>
        </p>
      </>
    ),
  },
  {
    id: "terms-user-responsibilities",
    title: "User Responsibilities",
    content: (
      <>
        <p>
          Use inputs you have permission to process and check the tool’s
          supported formats. Keep originals or backups where appropriate and
          review outputs before sharing, publishing, or relying on them. Protect
          sensitive material on your device, including copies in downloads and
          the clipboard.
        </p>
      </>
    ),
  },
  {
    id: "terms-user-content",
    title: "User-Provided Content and Files",
    content: (
      <>
        <p>
          The inspected tools process supported text, source code, metadata,
          images, PDFs, and calculation inputs in your browser. SpiffyTool does
          not claim ownership of or seek a license to inputs you process locally
          under this draft. You remain responsible for the rights and
          permissions needed to use your inputs and any resulting output. See
          the <a href="/privacy-policy">Privacy Policy draft</a> for details
          about tool processing and website requests.
        </p>
      </>
    ),
  },
  {
    id: "terms-intellectual-property",
    title: "Intellectual Property",
    content: (
      <>
        <p>
          Rights in SpiffyTool’s original website content, branding, interface,
          and software belong to their respective owners. The operator still
          needs to confirm ownership and permissions for those materials.
          Third-party libraries and open-source components remain subject to
          their own terms.
        </p>
        <p>
          Rights in inputs and generated outputs depend on the underlying
          material and applicable law. Processing content with a SpiffyTool
          utility does not itself grant permission to reuse someone else’s
          material.
        </p>
      </>
    ),
  },
  {
    id: "terms-third-parties",
    title: "Third-Party Software and External Services",
    content: (
      <>
        <p>
          SpiffyTool uses Next.js to serve the site, PDF.js for previews, and
          pdf-lib for PDF merging. Other bundled components support formatting
          and compression. Their respective licenses may apply. These bundled
          tools run locally when processing supported inputs in the inspected
          paths. No external tool processing API was detected.
        </p>
        <p>
          External websites have their own terms and privacy practices.
          Production hosting is pending selection. The current Contact form has
          no delivery provider.
        </p>
      </>
    ),
  },
  {
    id: "terms-tool-results",
    title: "Tool Results and Accuracy",
    content: (
      <>
        <p>
          Formatting and validation depend on supported syntax and formats.
          Review code before using it in a project. Generated metadata does not
          control how search engines or social platforms display, index, or rank
          a page.
        </p>
        <p>
          Image compression can change quality and may preserve metadata if the
          original file is retained. PDF support varies by document. Open merged
          files and confirm the expected pages, order, and content before using
          them.
        </p>
        <p>
          Date calculations depend on the selected conventions and inputs.
          Counting with the end date included can produce a different result
          from excluding it. Business-day results use your selected working days
          and manually entered holidays. Check official holidays and deadlines
          with the relevant authority. See the{" "}
          <a href="/disclaimer">Disclaimer draft</a> for more on tool
          limitations.
        </p>
      </>
    ),
  },
  {
    id: "terms-educational-content",
    title: "Educational and Blog Content",
    content: (
      <>
        <p>
          SpiffyTool publishes educational guides and practical examples for
          general information. Articles may become outdated and may not apply to
          your situation. Verify information before using it for important
          decisions, and seek qualified advice when your circumstances call for
          it.
        </p>
      </>
    ),
  },
  {
    id: "terms-availability",
    title: "Service Availability and Changes",
    content: (
      <>
        <p>
          Maintenance and technical problems can interrupt access. Tools and
          features may be corrected, updated, or discontinued. Save copies of
          important results while they are available. Changes to the service are
          subject to any mandatory rights that apply.
        </p>
      </>
    ),
  },
  {
    id: "terms-advertising",
    title: "Advertising and Future Integrations",
    content: (
      <>
        <p>
          The audited application has no active advertising or analytics
          integration. Google Analytics and Google AdSense are planned for after
          deployment. Before activation, SpiffyTool needs to review what each
          integration would collect or share, update relevant disclosures, and
          assess applicable consent or other controls.
        </p>
      </>
    ),
  },
  {
    id: "terms-privacy",
    title: "Privacy",
    content: (
      <>
        <p>
          The <a href="/privacy-policy">Privacy Policy draft</a> explains local
          processing, ordinary page and asset requests, search URLs, and saved
          browser preferences such as theme, favorites, and recent tools. It
          also describes the current limits of the Contact form and the
          production practices that still need confirmation.
        </p>
      </>
    ),
  },
  {
    id: "terms-warranties",
    title: "Warranty Limitations",
    content: (
      <>
        <p>
          SpiffyTool provides general-purpose utilities. Results and file
          compatibility depend on the tool, inputs, and browser. The draft gives
          no assurance of perfect accuracy, error-free or uninterrupted
          operation, absolute security, or suitability for a particular purpose.
          Any final warranty language is subject to legal review and must
          preserve mandatory rights and protections.
        </p>
      </>
    ),
  },
  {
    id: "terms-liability",
    title: "Limitation of Liability",
    content: (
      <>
        <p>
          A final liability provision would need to account for the nature of
          the service and the responsibilities the law places on the operator
          and users. Any limitation must preserve liability and remedies that
          applicable law protects. This section remains subject to qualified
          legal review.
        </p>
      </>
    ),
  },
  {
    id: "terms-restriction",
    title: "Access Restrictions and Misuse",
    content: (
      <>
        <p>
          Reasonable measures may be used to protect the site against abuse,
          security threats, or disruption, subject to applicable legal
          obligations. SpiffyTool currently provides tools without user accounts.
        </p>
      </>
    ),
  },
  {
    id: "terms-governing-law",
    title: "Governing Law and Dispute Resolution",
    content: (
      <>
        <p>
          The operator’s supplied country is Pakistan. The owner has yet to
          confirm a proposed governing law or dispute resolution approach. Those
          decisions require qualified legal review, including how any provisions
          would interact with mandatory protections for users in relevant
          markets.
        </p>
      </>
    ),
  },
  {
    id: "terms-changes",
    title: "Changes to These Terms",
    content: (
      <>
        <p>
          These terms may change when SpiffyTool updates its features or
          infrastructure, or when relevant requirements change. The effective
          date, publication process, notice requirements, and any acceptance
          step are pending final review.
        </p>
      </>
    ),
  },
  {
    id: "terms-contact",
    title: "Contact Information",
    content: (
      <>
        <p>
          The <a href="/contact">Contact page</a> has a form that validates
          entries in your browser. It cannot deliver messages at this stage.
          Working support and privacy channels are required before public
          launch.
        </p>
      </>
    ),
  },
];
