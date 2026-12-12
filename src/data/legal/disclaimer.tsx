import Link from "next/link";
import type { LegalSection } from "@/components/legal/legal-page-layout";
export const sections: LegalSection[] = [
  {
    id: "disclaimer-introduction",
    title: "General Information and Tool Accuracy",
    content: (
      <p>
        SpiffyTool provides general-purpose utilities and educational guides.
        Results depend on the inputs, settings, and browser. Verify important
        outputs before using them and seek qualified advice for decisions that
        require professional judgment.
      </p>
    ),
  },
  {
    id: "disclaimer-developer",
    title: "Developer and Text Tools",
    content: (
      <p>
        JSON, HTML, and CSS tools rely on supported syntax and parser behavior.
        Formatting or validation does not establish that code is secure,
        accessible, or suitable for production. Text counts, reading estimates,
        case conversion, cleanup, and duplicate detection depend on each tool’s
        rules and your settings.
      </p>
    ),
  },
  {
    id: "disclaimer-seo-tools",
    title: "SEO Tools",
    content: (
      <p>
        The metadata, Open Graph, and slug tools generate suggestions or
        previews. Search engines and social platforms may rewrite or ignore
        metadata. Using these tools cannot guarantee ranking, indexing, or a
        particular display.
      </p>
    ),
  },
  {
    id: "disclaimer-image",
    title: "Image Compression",
    content: (
      <p>
        Target file sizes are best-effort results. Compression may change image
        quality, dimensions, or format depending on your settings. If the tool
        keeps the original file, embedded metadata may remain. Keep the original
        and inspect the download where quality or privacy matters.
      </p>
    ),
  },
  {
    id: "disclaimer-pdf",
    title: "PDF Merging",
    content: (
      <p>
        PDF support varies with the file and its features. Keep the originals
        and check that the merged PDF opens in your viewer and has the expected
        page count, order, and content. Verify any advanced document features
        you need before relying on the merged copy.
      </p>
    ),
  },
  {
    id: "disclaimer-calculators",
    title: "Date Difference Calculator",
    content: (
      <p>
        The calculator uses calendar dates and your selected counting
        convention. Business-day results use the working days and holidays you
        enter. Hours, minutes, and seconds are conversions based on 24 hours per
        day. Clock changes and time zones can affect actual elapsed time.
        Independently verify important dates and official deadlines with the
        relevant authority.
      </p>
    ),
  },
  {
    id: "disclaimer-education",
    title: "Educational Content",
    content: (
      <p>
        Published guides provide general information and examples. Software and
        platform behavior can change. Verify consequential details against
        current documentation.
      </p>
    ),
  },
  {
    id: "disclaimer-external",
    title: "Third-Party Links and Services",
    content: (
      <p>
        External sites control their own content and practices. See the{" "}
        <Link href="/privacy-policy">Privacy Policy</Link> for details about the
        services SpiffyTool uses.
      </p>
    ),
  },
  {
    id: "disclaimer-availability",
    title: "Availability and Liability",
    content: (
      <p>
        Tools and guides may change or become unavailable. Any limits on
        warranties or liability are subject to applicable law and mandatory
        protections. See the{" "}
        <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
      </p>
    ),
  },
  {
    id: "disclaimer-contact",
    title: "Contact",
    content: (
      <p>
        For questions about the tools or guides, use the{" "}
        <Link href="/contact">Contact form</Link> when delivery is available.
      </p>
    ),
  },
];
