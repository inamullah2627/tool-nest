import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/design/icon";
import { articleCategories, articles } from "@/data/articles";

import { getArticleReadingTime } from "@/lib/blog/article-content";
import { filterAndSortArticles } from "@/lib/blog/articles";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function HomeGuides() {
  const guides = filterAndSortArticles(
    articles.filter(
      (article) => article.status === "published" && article.content?.length,
    ),
    { search: "", category: "all", sort: "newest" },
  ).slice(0, 3);

  return (
    <section id="blog">
      <div className="wrap">
        <div className="home-guides-heading">
          <div className="sh">
            <h2>Helpful Guides and Tutorials</h2>
          </div>
          <Link href="/blog" className="btn">
            View All Articles
          </Link>
        </div>
        <div className="bg3">
          {guides.map((article) => {
            const category = articleCategories[article.category];
            return (
              <article
                className="post"
                key={article.slug}
                style={{ "--c": category.color } as React.CSSProperties}
              >
                {article.featuredImage && (
                  <div className="th home-guide-image">
                    <Image
                      src={article.featuredImage}
                      alt={article.featuredImageAlt ?? ""}
                      fill
                      sizes="(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                )}
                <div className="bd">
                  <div className="meta">
                    <b>{category.name}</b>
                    <span>{getArticleReadingTime(article)} min read</span>
                    <time dateTime={article.publishedAt}>
                      {dateFormatter.format(new Date(article.publishedAt))}
                    </time>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.excerpt}</p>
                  <Link
                    className="rd"
                    href={`/blog/${article.slug}`}
                    aria-label={`Read Article: ${article.title}`}
                  >
                    Read Article <Icon name="arrow" size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
