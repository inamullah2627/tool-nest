import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon } from "@/components/design/icon";
import { siteConfig } from "@/config/site";
import { SearchForm, SearchResults } from "@/features/search/search-page";

const title = `Search ${siteConfig.name}`;
const description =
  "Search available SpiffyTool tools, categories and resources.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: true },
  openGraph: {
    title,
    description,
    url: siteConfig.routes.search,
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
};

export default function SearchRoute() {
  return (
    <div className="search-page">
      <DesignHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="hero ph search-hero">
          <div className="wrap">
            <nav className="bcr" aria-label="Breadcrumb">
              <Link href="/">
                <Icon name="home" size={14} />
                Home
              </Link>
              <span>/</span>
              <span aria-current="page">Search Results</span>
            </nav>
            <h1>Search SpiffyTool</h1>
            <p className="lead">
              Find the right tools, helpful guides and resources for your
              everyday tasks.
            </p>
            <Suspense>
              <SearchForm />
            </Suspense>
          </div>
        </section>
        <Suspense>
          <SearchResults />
        </Suspense>
        <section className="search-cta">
          <div className="wrap">
            <div className="cta">
              <h2>Still Looking for the Right Tool?</h2>
              <p>
                Explore our growing collection of free online utilities or
                suggest a tool you would like to see.
              </p>
              <Link href="/tools" className="btn w">
                Explore All Tools
              </Link>
              <Link href="/contact?inquiry=feature-request" className="sl">
                Suggest a Tool
              </Link>
            </div>
          </div>
        </section>
      </main>
      <DesignFooter />
    </div>
  );
}
