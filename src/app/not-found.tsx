import type { Metadata } from "next";
import { NotFoundPage } from "@/features/not-found/not-found-page";
import { siteConfig } from "@/config/site";

const title = "Page Not Found";
const description = "The requested SpiffyTool page could not be found.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/404",
    type: "website",
    siteName: siteConfig.name,
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [siteConfig.socialImage],
  },
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <NotFoundPage />;
}
