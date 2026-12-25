"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon, type IconName } from "@/components/design/icon";
import {
  legalEffectiveDate,
  legalLastUpdatedDate,
  type LegalPath,
} from "@/config/legal-publication";

export type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

export type LegalDocumentLink = {
  title: string;
  href?: string;
};

type Highlight = {
  icon: IconName;
  title: string;
  description: string;
};

type Props = {
  title: string;
  label: string;
  description: string;
  icon: IconName;
  document: LegalPath;
  highlights?: Highlight[];
  sections: LegalSection[];
  contactHeading: string;
  contactText: string;
  contactHref?: string;
  contactIcon?: IconName;
  relatedDocuments: LegalDocumentLink[];
};

export function LegalPageLayout({
  title,
  label,
  description,
  icon,
  document: legalPath,
  highlights = [],
  sections,
  contactHeading,
  contactText,
  contactHref = "/contact",
  contactIcon = "msg",
  relatedDocuments,
}: Props) {
  const updatedDate =
    legalPath === "/privacy-policy" || legalPath === "/disclaimer"
      ? "2026-12-25"
      : legalLastUpdatedDate;
  const effectiveDate = legalEffectiveDate(legalPath);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateActive = () => {
      let current = sections[0]?.id ?? "";
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 150)
          current = section.id;
      }
      setActiveId(current);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, [sections]);

  const navigate = (id: string) => {
    const target = document.getElementById(id);
    window.history.replaceState(null, "", `#${id}`);
    setMobileOpen(false);
    // Wait for the mobile list to collapse before measuring the destination.
    window.requestAnimationFrame(() => {
      target?.scrollIntoView({ block: "start" });
      target?.querySelector("h2")?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="legal-page">
      <DesignHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="hero ph legal-hero">
          <div className="wrap">
            <nav className="bcr" aria-label="Breadcrumb">
              <Link href="/">
                <Icon name="home" size={14} />
                Home
              </Link>
              <Icon name="chev" size={14} />
              <span aria-current="page">{title}</span>
            </nav>
            <span className="cico legal-hero-icon">
              <Icon name={icon} size={28} />
            </span>
            <div>
              <span className="eyebrow">{label}</span>
            </div>
            <h1>{title}</h1>
            <p className="lead">{description}</p>
            <p className="legal-meta">
              <Icon name="clock" size={14} />
              Last updated <time dateTime={updatedDate}>{updatedDate}</time>
            </p>
            {effectiveDate && (
              <p className="legal-meta">
                <Icon name="clock" size={14} />
                Effective <time dateTime={effectiveDate}>{effectiveDate}</time>
              </p>
            )}
          </div>
        </section>

        {highlights.length > 0 && (
          <section className="legal-highlights-section">
            <div className="wrap">
              <div className="fcg legal-highlights">
                {highlights.map((item) => (
                  <article className="tc" key={item.title}>
                    <span className="cico">
                      <Icon name={item.icon} size={22} />
                    </span>
                    <h2>{item.title}</h2>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="legal-main-section">
          <div className="wrap">
            <div className="legal-grid">
              <nav
                className={`legal-toc ${mobileOpen ? "open" : ""}`}
                aria-label="On this page"
              >
                <p className="legal-toc-heading legal-toc-label">
                  On This Page
                </p>
                <button
                  className="legal-toc-heading"
                  type="button"
                  aria-expanded={mobileOpen}
                  aria-controls="legal-toc-list"
                  onClick={() => setMobileOpen((value) => !value)}
                >
                  <span>On This Page</span>
                  <Icon name="chev" size={16} />
                </button>
                <ol id="legal-toc-list">
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <button
                        type="button"
                        className={activeId === section.id ? "active" : ""}
                        aria-current={
                          activeId === section.id ? "true" : undefined
                        }
                        onClick={() => navigate(section.id)}
                      >
                        <span>{index + 1}</span>
                        {section.title}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>

              <article className="ac legal-content">
                {!effectiveDate && (
                  <div className="callout legal-draft-notice">
                    <Icon name="alert" size={20} />
                    <p>
                      <strong>Draft.</strong> Publication is pending.
                    </p>
                  </div>
                )}
                {sections.map((section, index) => (
                  <section
                    className="legal-section"
                    id={section.id}
                    key={section.id}
                  >
                    <h2 tabIndex={-1}>
                      <span>{index + 1}</span>
                      {section.title}
                    </h2>
                    {section.content}
                  </section>
                ))}

                <div className="legal-contact-card">
                  <span className="cico">
                    <Icon name={contactIcon} size={26} />
                  </span>
                  <div>
                    <h2>{contactHeading}</h2>
                    <p>{contactText}</p>
                  </div>
                  <Link className="btn pr" href={contactHref}>
                    Contact Us
                  </Link>
                </div>
                <div className="legal-related">
                  <h2>Related Legal Documents</h2>
                  <div>
                    {relatedDocuments.map((document) =>
                      document.href ? (
                        <Link
                          className="legal-related-card"
                          href={document.href}
                          key={document.title}
                        >
                          <span>
                            <Icon name="file" size={18} />
                          </span>
                          {document.title}
                          <Icon name="arrow" size={16} />
                        </Link>
                      ) : (
                        <div
                          className="legal-related-card"
                          key={document.title}
                        >
                          <span>
                            <Icon name="file" size={18} />
                          </span>
                          {document.title}
                          <span className="soon">Coming Soon</span>
                        </div>
                      ),
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn legal-back-top"
                  onClick={() => {
                    window.scrollTo({ top: 0 });
                    document
                      .getElementById("main-content")
                      ?.focus({ preventScroll: true });
                  }}
                >
                  <Icon name="arrow" size={16} />
                  Back to top
                </button>
              </article>
            </div>
          </div>
        </section>
      </main>
      <DesignFooter />
    </div>
  );
}
