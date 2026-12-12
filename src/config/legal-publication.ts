import type { Metadata } from "next";
import { siteConfig, siteEnvironment } from "@/config/site";

export const legalDocuments = {
  "/privacy-policy": {
    title: "Privacy Policy",
    description:
      "Learn how SpiffyTool handles your information, browser-based tool processing, contact form data, privacy rights, and third-party infrastructure services.",
  },
  "/terms-and-conditions": {
    title: "Terms & Conditions",
    seoTitle: "Terms and Conditions",
    description:
      "Read SpiffyTool's Terms and Conditions to understand acceptable use, user responsibilities, service limitations, and the terms of using our tools.",
  },
  "/disclaimer": {
    title: "Disclaimer",
    description:
      "Read SpiffyTool's Disclaimer to understand tool accuracy, service limitations, and your responsibility when using results from our online tools.",
  },
} as const;

export type LegalPath = keyof typeof legalDocuments;
type Publication =
  | { status: "pending" }
  | { status: "approved"; effectiveDates: Record<LegalPath, string | null> };

function publicationStatus(): Publication {
  return {
    status: "approved",
    effectiveDates: {
      "/privacy-policy": "2026-12-12",
      "/terms-and-conditions": "2026-12-12",
      "/disclaimer": "2026-12-12",
    },
  };
}

const publication = publicationStatus();
const effectiveDates =
  publication.status === "approved" &&
  Object.values(publication.effectiveDates).every(Boolean)
    ? publication.effectiveDates
    : undefined;

export const legalLastUpdatedDate = "2026-12-12";
export const indexLegalDocuments =
  effectiveDates !== undefined && siteEnvironment.mode === "release";

export function legalEffectiveDate(path: LegalPath) {
  return effectiveDates?.[path] ?? undefined;
}

export function legalMetadata(path: LegalPath): Metadata {
  const document = legalDocuments[path];
  const { description } = document;
  const pageTitle = "seoTitle" in document ? document.seoTitle : document.title;
  const title = `${pageTitle} | ${siteConfig.name}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: indexLegalDocuments ? undefined : { index: false, follow: false },
    openGraph: {
      siteName: siteConfig.name,
      title,
      description,
      url: path,
      type: "website",
      images: [siteConfig.socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteConfig.socialImage],
    },
  };
}
