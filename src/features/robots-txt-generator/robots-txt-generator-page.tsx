"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { RobotsWorkspace } from "./robots-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
const tool = tools.find((item) => item.slug === "robots-txt-generator")!;
const steps: Array<[IconName, string, string]> = [
  [
    "grid",
    "Pick a preset",
    "Start with General Website, WordPress, Blogger or Custom Configuration, then edit it to fit your site.",
  ],
  [
    "sliders",
    "Set crawler rules",
    "Choose default access, add crawler groups and list the paths to allow or disallow.",
  ],
  [
    "link",
    "Add sitemap URLs",
    "Add one or more absolute sitemap URLs. Only the format is checked.",
  ],
  [
    "download",
    "Copy or download",
    "Review the warnings, then copy the file or download robots.txt.",
  ],
];
const faqs = [
  [
    "What is a robots.txt generator?",
    "A robots.txt generator builds the text of a robots.txt file from the crawler rules and sitemap URLs you choose, so you do not have to write the syntax by hand.",
  ],
  [
    "How do I create a robots.txt file?",
    "Pick a preset, adjust the crawler groups and Allow and Disallow rules, add any sitemap URLs, then copy or download the result and publish it at the root of your site.",
  ],
  [
    "Where should I place my robots.txt file?",
    "At the root of the website origin it applies to, for example https://example.com/robots.txt. Some platforms manage the file through their own settings.",
  ],
  [
    "What is the difference between Allow and Disallow?",
    "Disallow asks crawlers not to request a path. Allow permits a path and is often used to make an exception inside a disallowed folder.",
  ],
  [
    "Can robots.txt prevent a page from appearing in Google?",
    "Not reliably. Robots.txt controls crawling, and a blocked URL can still appear in results if other pages link to it. Use a noindex directive on a crawlable page, or authentication, to keep a page out of results.",
  ],
  [
    "Can I add multiple sitemaps to robots.txt?",
    "Yes. Add one Sitemap line for each absolute sitemap URL.",
  ],
  [
    "How do I generate robots.txt for WordPress?",
    "Choose the WordPress preset, review the example rules, enter your own sitemap URL and check whether an SEO plugin or your host already manages the file.",
  ],
  [
    "Can I create a custom robots.txt file for Blogger?",
    "Yes. Choose the Blogger preset, edit it, and add your blog’s own sitemap URL. Then paste the result into Blogger’s custom robots.txt setting.",
  ],
  [
    "Does Google support Crawl-delay?",
    "No. Googlebot ignores Crawl-delay. Some other crawlers support it, so it is off by default here.",
  ],
  [
    "Can robots.txt block AI crawlers?",
    "You can add groups for named AI-related crawlers, and compliant ones may follow them. Crawler tokens differ in purpose, and robots.txt does not guarantee that content is never accessed or used. Check each company’s documentation.",
  ],
  [
    "Is robots.txt a security feature?",
    "No. It is a public file that only compliant crawlers honor. Never use it to protect confidential content.",
  ],
  [
    "Is this robots.txt generator free?",
    "Yes. It is free to use, needs no signup and runs in your browser.",
  ],
] as const;
const examples = [
  [
    "Allow crawling",
    "User-agent: *\nDisallow:",
    "An empty Disallow blocks nothing, so all compliant crawlers may crawl the whole site.",
  ],
  [
    "Block all crawling",
    "User-agent: *\nDisallow: /",
    "Warning: this asks compliant crawlers not to crawl any page. Use it only when you really mean to, such as on a staging site.",
  ],
  [
    "Restrict specific directories",
    "User-agent: *\nDisallow: /admin/\nDisallow: /private/\nAllow: /public/",
    "Paths are relative to the site root and case-sensitive. Remember that listing a path in robots.txt makes it publicly visible.",
  ],
  [
    "WordPress example",
    "User-agent: *\nDisallow: /wp-admin/\nAllow: /wp-admin/admin-ajax.php",
    "An example only. Review it against your own setup before publishing.",
  ],
  [
    "Blogger example",
    "User-agent: *\nDisallow: /search\nAllow: /",
    "An example for a typical Blogger site. Confirm it suits your blog.",
  ],
  [
    "Adding sitemap URLs",
    "User-agent: *\nDisallow:\n\nSitemap: https://example.com/sitemap.xml\nSitemap: https://example.com/news-sitemap.xml",
    "Sitemap lines use absolute URLs and apply regardless of user-agent groups. These URLs are placeholders.",
  ],
] as const;
const mistakes = [
  [
    "alert",
    "Blocking the entire website",
    "A single Disallow: / under User-agent: * asks every compliant crawler to stay out. It is easy to publish by accident.",
  ],
  [
    "code",
    "Blocking rendering resources",
    "Blocking folders that hold CSS or JavaScript can stop crawlers from seeing pages as visitors do.",
  ],
  [
    "eye",
    "Confusing crawling with indexing",
    "Robots.txt controls crawling. A blocked URL can still be indexed if other pages link to it.",
  ],
  [
    "bot",
    "Using unsupported directives",
    "Noindex and Host are not valid robots.txt directives, and Crawl-delay is not supported by every crawler.",
  ],
  [
    "shieldc",
    "Treating it as security",
    "Robots.txt is public and only honored by compliant crawlers. It does not protect confidential content.",
  ],
  [
    "link",
    "Publishing the wrong sitemap URL",
    "A typo or an outdated path sends crawlers to a missing sitemap. Check the URL in a browser first.",
  ],
] as const;
export function RobotsGeneratorPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const relatedIds = [
    "meta-tag-generator",
    "url-slug-generator",
    "html-formatter",
    "open-graph-generator",
  ];
  const related = relatedIds
    .map((id) => tools.find((item) => item.id === id))
    .filter((item): item is (typeof tools)[number] =>
      Boolean(item && item.implementationStatus === "operational"),
    );
  return (
    <ToolPageLayout
      tool={tool}
      icon="bot"
      heading="Free Robots.txt Generator"
      description="Create a robots.txt file online for free. Customize crawler rules, add sitemap URLs, and copy or download your robots.txt file in seconds."
      trustItems={[
        "Free to Use",
        "No Signup Required",
        "Browser-Based Generation",
      ]}
    >
      <RobotsWorkspace />{" "}
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Use the Robots.txt Generator</h2>
          </div>
          <div className="steps">
            {steps.map(([icon, title, text], index) => (
              <div className="st" key={title}>
                <div className="nm">
                  <Icon name={icon} size={28} />
                  <b>0{index + 1}</b>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="edu">
            <h2>Common Robots.txt Mistakes</h2>
            {mistakes.map(([, title, text]) => (
              <p key={title}>
                <b>{title}. </b>
                {text}
              </p>
            ))}
            <h2>Robots.txt Examples</h2>
            <div className="robotExamples">
              {examples.map(([title, code, note]) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <pre tabIndex={0}>{code}</pre>
                  <p>{note}</p>
                </article>
              ))}
            </div>
            <h2>Understanding Robots.txt</h2>
            <h3>What Is a Robots.txt File?</h3>
            <p>
              A robots.txt file is a plain text file at the root of a website
              that tells compliant crawlers which URLs they may request. It
              manages crawling, not indexing. A URL blocked in robots.txt can
              still appear in search results if other pages link to it, usually
              without a description. To keep a page out of search results, use a
              noindex robots meta tag or header on a page crawlers can fetch, or
              put private content behind authentication.
            </p>
            <p>
              For a step-by-step walkthrough, see{" "}
              <Link href="/blog/how-to-create-robots-txt-file">
                How to Create a Robots.txt File
              </Link>
              .
            </p>
            <h3>How Robots.txt Rules Work</h3>
            <ul>
              <li>
                <code>User-agent</code> names the crawler a group applies to.{" "}
                <code>*</code> matches crawlers that have no more specific
                group.
              </li>
              <li>
                <code>Disallow</code> lists a path crawlers should not request.
                An empty value blocks nothing.
              </li>
              <li>
                <code>Allow</code> permits a path, often as an exception inside
                a disallowed folder.
              </li>
              <li>
                <code>Sitemap</code> gives the absolute URL of a sitemap and
                applies regardless of user-agent groups.
              </li>
            </ul>
            <p>
              Paths are relative to the site origin and case-sensitive. For
              crawlers that support wildcards, such as Google and Bing,{" "}
              <code>*</code> matches any sequence of characters and{" "}
              <code>$</code> marks the end of a URL. These crawlers generally
              follow the most specific matching rule, and the order of rules
              alone does not decide the outcome. A crawler uses only the most
              specific user-agent group that matches it, so a Googlebot group
              does not inherit rules from the <code>*</code> group. Optional
              directives such as Crawl-delay are supported by some crawlers and
              not others. Google does not support it.
            </p>
            <h3>Robots.txt Generator for WordPress</h3>
            <p>
              The WordPress preset blocks <code>/wp-admin/</code> and allows{" "}
              <code>/wp-admin/admin-ajax.php</code>, which some themes and
              plugins use for front-end features. It is an example, not a
              universal recommendation. When no physical file exists, WordPress
              serves a virtual robots.txt, and an SEO plugin or your host may
              manage the file instead. Sitemap paths also differ between sites
              and plugins, so enter your own. Avoid blocking folders such as{" "}
              <code>/wp-content/</code> unless you know that no CSS, JavaScript
              or images needed for rendering live there.
            </p>
            <h3>Custom Robots.txt Generator for Blogger</h3>
            <p>
              Blogger lets you add a custom robots.txt in its crawler and
              indexing settings. The Blogger preset disallows{" "}
              <code>/search</code>, which covers label and search result pages,
              and allows the rest of the site. Replace the sitemap field with
              the sitemap URL of your own blog and check the result against your
              settings before you save it.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Robots.txt is public and only honored by compliant crawlers. Do
                not rely on it to hide sensitive pages.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="related-heading">
            <div className="sh">
              <h2>Related SEO Tools</h2>
            </div>
            <Link href="/tools/category/seo" className="btn">
              View All SEO Tools
            </Link>
          </div>
          <div className="fcg">
            {related.map((item) => (
              <ExactToolCard tool={item} detailedIcon key={item.id} />
            ))}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <JsonLd data={buildFaqPageSchema(faqs)} />
            <h2>Robots.txt Generator FAQs</h2>
          </div>
          <div className="faq">
            {faqs.map(([question, answer], index) => (
              <div
                className={`qi ${openFaq === index ? "open" : ""}`}
                key={question}
              >
                <button
                  aria-expanded={openFaq === index}
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                >
                  {question}
                  <Icon name="plus" size={20} />
                </button>
                <p className="qa">{answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <span className="mono-d category-mono-left">txt</span>
            <span className="mono-d category-mono-right">bot</span>
            <h2>Explore More SEO Tools</h2>
            <p>
              Discover free utilities for metadata, URLs and content workflows.
            </p>
            <Link href="/tools/category/seo" className="btn w">
              Explore SEO Tools
            </Link>
            <Link href="/tools" className="sl">
              View All Tools
            </Link>
          </div>
        </div>
      </section>
    </ToolPageLayout>
  );
}
