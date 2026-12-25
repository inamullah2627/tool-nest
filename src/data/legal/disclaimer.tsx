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
        JSON Formatter, HTML Formatter, and CSS Minifier rely on supported
        syntax and parser behavior. Formatting or validation alone cannot
        establish that code is secure, accessible, or production-ready. Word
        Counter totals and reading estimates depend on its counting rules.
        Check results from Case Converter, Text Cleaner, and Remove Duplicate
        Lines against your original text and settings.
      </p>
    ),
  },
  {
    id: "disclaimer-seo-tools",
    title: "SEO Tools",
    content: (
      <p>
        Meta Tag Generator, Open Graph Generator, and URL Slug Generator
        produce draft metadata, previews, or suggested slugs. Search engines and social platforms may rewrite or ignore
        metadata. Using these tools cannot guarantee ranking, indexing, or a
        particular display. Review the rules from Robots.txt Generator before
        publishing them. A robots.txt file cannot prevent access to private
        content or guarantee that a URL stays out of search results.
      </p>
    ),
  },
  {
    id: "disclaimer-image",
    title: "Image Compression, Resizing, and Cropping",
    content: (
      <p>
        Image Compressor attempts to reach your target file size. Compression may change image
        quality, dimensions, or format depending on your settings. If the tool
        keeps the original file, embedded metadata may remain. Keep the original
        and inspect the download where quality or privacy matters. After using
        Image Resizer or Image Cropper, check the dimensions and make sure the
        image includes the details you need.
      </p>
    ),
  },
  {
    id: "disclaimer-pdf",
    title: "PDF Merging and Conversion",
    content: (
      <p>
        PDF Merger support varies with the file and its features. Keep the originals
        and check that the merged PDF opens in your viewer and has the expected
        page count, order, and content. Existing links and other page content
        can carry through to the merged PDF. Verify links and advanced document
        features before relying on the merged copy. Use a dedicated review
        process for malware screening, redaction, or sanitization before
        sharing a sensitive document. With JPG to PDF, check page order and
        image quality. With PDF to JPG, text becomes part of the image and
        can’t be selected as text in the JPG.
      </p>
    ),
  },
  {
    id: "disclaimer-calculators",
    title: "Date Difference Calculator and Matrix Density Calculator",
    content: (
      <p>
        The Date Difference Calculator uses calendar dates and your selected
        counting convention. Working-day results use your selected weekdays
        and any holidays you enter manually. Hours, minutes, and seconds are conversions based on 24 hours per
        day. Clock changes and time zones can affect actual elapsed time.
        Independently verify important dates and official deadlines with the
        relevant authority. Matrix Density Calculator results depend on the
        entries you provide. Calculator results are for general information
        and do not constitute financial, medical, legal, or tax advice.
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
        Inam ullah operates SpiffyTool (https://spiffytool.com) as an
        individual based in Pakistan. For questions about the tools or
        guides, use the <Link href="/contact">Contact form</Link> or email{" "}
        <a href="mailto:contact@spiffytool.com">contact@spiffytool.com</a>.
      </p>
    ),
  },
];
