import type { IconName } from "@/components/design/icon";
import type { LegalSection } from "@/components/legal/legal-page-layout";

export const disclaimerHighlights: Array<{
  icon: IconName;
  title: string;
  description: string;
}> = [
  {
    icon: "info",
    title: "Informational Purpose",
    description:
      "Tools and content are provided for general informational and practical purposes.",
  },
  {
    icon: "clipboardCheck",
    title: "Independent Verification",
    description: "Verify important tool outputs before relying on them.",
  },
  {
    icon: "shieldCheck",
    title: "User Responsibility",
    description:
      "Users are responsible for how they use tools and their results.",
  },
  {
    icon: "external",
    title: "External Services",
    description:
      "Third-party websites and services operate under their own policies.",
  },
];

export const disclaimerSections: LegalSection[] = [
  {
    id: "disclaimer-general",
    title: "Introduction and Scope",
    content: (
      <>
        <p>
          SpiffyTool provides free browser-based utilities, website information,
          and practical guides. You can use the current tools without
          registering. This draft explains what the tools and guides can help
          with and what to check before relying on them.
        </p>
        <p>
          The <a href="/privacy-policy">Privacy Policy draft</a> explains how
          SpiffyTool handles information. The{" "}
          <a href="/terms-and-conditions">Terms &amp; Conditions draft</a>{" "}
          covers access, acceptable use, and user responsibilities. This
          Disclaimer is pending legal review.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-accuracy",
    title: "General Information and Tool Accuracy",
    content: (
      <>
        <p>
          SpiffyTool’s utilities assist with everyday digital tasks. Outputs can
          vary with your inputs, settings, supported formats, browser
          capabilities, and the rules each tool uses. Check results that matter
          to your work before relying on them.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-developer-tools",
    title: "Developer Tools",
    content: (
      <>
        <p>
          JSON Formatter can format, minify, and validate supported JSON. HTML
          Formatter and CSS Minifier can format or minify supported source.
          Unsupported syntax, malformed input, and processing limits can cause
          errors or affect the output.
        </p>
        <p>
          Syntax checks and formatting have a limited scope. Test the output in
          your target environment and review it for functional correctness,
          compatibility, and security before deploying it.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-text-tools",
    title: "Text Tools",
    content: (
      <>
        <p>
          Word Counter results can vary with text structure, language, Unicode
          characters, and counting conventions. Case Converter, Remove Duplicate
          Lines, and Text Cleaner apply the conversion, comparison, or cleanup
          options you select. Check transformed text before replacing an
          original, especially if capitalization, spacing, or repeated lines
          carry meaning.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-seo-tools",
    title: "SEO Tools",
    content: (
      <>
        <p>
          Meta Tag Generator, URL Slug Generator, and Open Graph Generator help
          you prepare tags and URLs to use on your site. Review the output and
          apply it where appropriate. Search engines and social platforms may
          rewrite, ignore, or display metadata differently. These tools offer no
          guarantee of indexing, rankings, organic traffic, click-through rates,
          or search and social preview appearance.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-image-pdf",
    title: "Image Tools",
    content: (
      <>
        <p>
          Image Compressor processes supported static JPEG, PNG, and WebP files
          in your browser. Output size and quality depend on the source,
          selected settings, and browser support and memory. A target file size
          is best effort. Compression may change image quality, and the tool may
          return the original when it is smaller than the re-encoded result.
        </p>
        <p>
          Keep the original and inspect the result before using it. Metadata
          such as EXIF or GPS information may survive, especially when the
          original is retained. Check the downloaded file if metadata matters.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-pdf",
    title: "PDF Tools",
    content: (
      <>
        <p>
          PDF Merger combines supported documents or selected pages in the order
          you choose and generates the output locally. Encrypted or
          password-protected PDFs are unsupported. Unreadable files and browser
          memory limits can prevent a merge or preview.
        </p>
        <p>
          PDF preview and merging are separate operations, so a preview error
          can occur even when merging works. The merger copies pages into a new
          PDF. Check the downloaded file for the expected page count, order, and
          content, and verify any advanced PDF features you need in your chosen
          viewer.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-calculators",
    title: "Calculator Tools",
    content: (
      <>
        <p>
          Date Difference Calculator has three modes. Date Difference counts
          between calendar dates. Add / Subtract Dates offsets a starting date
          by calendar units. Business Days counts using your selected working
          weekdays and manually entered holidays.
        </p>
        <p>
          Exclusive counting omits the later boundary and inclusive counting
          includes it. Reversed ranges count from the earlier date to the later
          date and show a notice. Calendar calculations account for leap years
          and month lengths. Month and year offsets can land on the last valid
          day of the destination month when the original day does not exist
          there.
        </p>
        <p>
          Hours, minutes, and seconds are conversions of counted calendar days,
          based on 24 hours per day. They do not measure elapsed time between
          timestamps or account for clock changes. The calculator does not
          determine official holidays, jurisdiction-specific working days, or
          legal and contractual counting rules. Verify official, contractual,
          tax, court, immigration, employment, and other consequential deadlines
          with the relevant authority.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-financial-medical",
    title: "Financial and Medical Information",
    content: (
      <>
        <p>
          Current tools provide general utility results without personalized
          financial or medical advice. Financial and health calculators are
          planned features. Tool-specific limitations and disclosures need
          review before any of those tools are released.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-educational-content",
    title: "Educational and Blog Content",
    content: (
      <>
        <p>
          SpiffyTool publishes educational guides with practical instructions and
          examples. They provide general information and can become outdated as
          software, standards, and platforms change. Verify important details
          against current documentation or another authoritative source before
          applying them.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-professional-advice",
    title: "No Personalized Professional Advice",
    content: (
      <>
        <p>
          Use the tools and guides for general information and practical
          assistance. Seek qualified advice when a decision calls for
          professional judgment, including legal, financial, health, tax, or
          security-sensitive technical matters.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-external-links",
    title: "External Links and Third-Party Services",
    content: (
      <>
        <p>
          External websites control their own content, terms, and privacy
          practices. A link is provided as a reference and does not imply
          endorsement. SpiffyTool also uses bundled libraries for local tool
          processing. Those libraries are separate from external services that
          receive information. See the{" "}
          <a href="/privacy-policy">Privacy Policy draft</a> for more about
          website requests and tool data.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-advertising",
    title: "Advertising and Future Integrations",
    content: (
      <>
        <p>
          The audited application has no active analytics or advertising
          integration. Google Analytics and Google AdSense are planned for after
          deployment. Before activating either one, SpiffyTool needs to review its
          data handling, update relevant disclosures, and assess applicable
          controls.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-availability",
    title: "Website Availability and Changes",
    content: (
      <>
        <p>
          Features may be updated, corrected, temporarily unavailable, or
          discontinued. Availability and compatibility depend on the service,
          browser, and device. Any changes remain subject to applicable
          mandatory legal protections.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-results",
    title: "User Responsibility and Output Verification",
    content: (
      <>
        <p>
          Choose inputs you are authorized to process, check supported formats,
          and select settings suitable for your task. Keep originals where
          appropriate, review generated files or text, and verify important
          calculations before relying on them. Protect sensitive information on
          your device, including saved files and clipboard contents.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-liability",
    title: "Warranty and Liability Limitations",
    content: (
      <>
        <p>
          The tools have practical limits in accuracy, availability, and
          compatibility. Final warranty and liability language requires
          qualified legal review and must preserve rights, remedies, and
          liability that applicable law protects. See the{" "}
          <a href="/terms-and-conditions">Terms &amp; Conditions draft</a> for
          the current treatment of these provisions.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-changes",
    title: "Changes to This Disclaimer",
    content: (
      <>
        <p>
          SpiffyTool may update this Disclaimer when tools or guides change, new
          tools or integrations become available, or relevant legal requirements
          change. The effective date and final publication remain pending.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer-contact",
    title: "Contact Information",
    content: (
      <>
        <p>
          The <a href="/contact">Contact page</a> has a form that validates
          entries in your browser. It cannot deliver messages. A monitored
          support and privacy channel still needs to be in place before public
          launch.
        </p>
      </>
    ),
  },
];
