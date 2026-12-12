import type { Metadata } from "next";
import { siteConfig, siteEnvironment } from "@/config/site";

export const legalDocuments = {
  "/privacy-policy": {
    title: "Privacy Policy",
    description:
      "How SpiffyTool handles tool inputs, browser preferences, visits, and contact inquiries.",
  },
  "/terms-and-conditions": {
    title: "Terms & Conditions",
    description: "Rules and responsibilities for using SpiffyTool.",
  },
  "/disclaimer": {
    title: "Disclaimer",
    description:
      "How to verify results and understand the limits of SpiffyTool’s utilities and guides.",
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
  const { title, description } = legalDocuments[path];
  const socialTitle = `${title} — ${siteConfig.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: indexLegalDocuments ? undefined : { index: false, follow: false },
    openGraph: {
      siteName: siteConfig.name,
      title: socialTitle,
      description,
      url: path,
      type: "website",
      images: [siteConfig.socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [siteConfig.socialImage],
    },
  };
}
