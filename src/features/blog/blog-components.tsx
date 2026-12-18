import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/design/icon";
import {
  articleCategories,
  type Article,
  type ArticleCover,
} from "@/data/articles";
import { getArticleReadingTime } from "@/lib/blog/article-content";

export function ArticleCard({ article }: { article: Article }) {
  const category = articleCategories[article.category];
  const href = article.content?.length ? `/blog/${article.slug}` : null;
  const action =
    article.status === "published" ? "Read article" : "Read sample article";
  const cover = (
    <ArticleCoverArt
      cover={article.cover}
      color={category.color}
      label={category.name}
      imageSrc={article.featuredImage}
      imageAlt={article.featuredImageAlt}
    />
  );
  return (
    <article
      className="post bpost"
      style={{ "--c": category.color } as React.CSSProperties}
    >
      {href ? (
        <Link
          className="blog-cover-link"
          href={href}
          aria-label={article.title}
        >
          {cover}
        </Link>
      ) : (
        cover
      )}
      <div className="bd">
        <div className="blog-card-labels">
          <span className="cat">{category.name}</span>
          <span className="mini">
            {article.status === "published" ? "Published" : "Preview"}
          </span>
        </div>
        <h3>
          {href ? (
            <Link className="blog-article-link" href={href}>
              {article.title}
            </Link>
          ) : (
            article.title
          )}
        </h3>
        <p className="bex">{article.excerpt}</p>
        <div className="bfoot">
          <ArticleMetadata article={article} />
          {href ? (
            <Link
              className="blog-coming"
              href={href}
              aria-label={`${action}: ${article.title}`}
            >
              {action}
            </Link>
          ) : (
            <span className="blog-coming">Article coming soon</span>
          )}
        </div>
      </div>
    </article>
  );
}

export function FeaturedArticle({ article }: { article: Article }) {
  const category = articleCategories[article.category];
  return (
    <article
      className="post bpost fa"
      style={{ "--c": category.color } as React.CSSProperties}
    >
      <Link
        className="facv blog-cover-link"
        href={`/blog/${article.slug}`}
        aria-label={article.title}
      >
        <ArticleCoverArt
          cover={article.cover}
          color={category.color}
          label={category.name}
          imageSrc={article.featuredImage}
          imageAlt={article.featuredImageAlt}
          preload
        />
      </Link>
      <div className="bd">
        <div className="top">
          <span className="eyebrow">
            <Icon name="spark" size={14} />
            {article.status === "published"
              ? "Featured Article"
              : "Featured Preview"}
          </span>
          <span className="cat">{category.name}</span>
        </div>
        <h2>
          <Link className="blog-article-link" href={`/blog/${article.slug}`}>
            {article.title}
          </Link>
        </h2>
        <p className="bex">{article.excerpt}</p>
        <div className="au">
          <span className="av" aria-hidden="true">
            TN
          </span>
          <div>
            <b>{article.author}</b>
            <small>
              {article.status === "published"
                ? "Editorial team"
                : "Unpublished sample article"}
            </small>
          </div>
        </div>
        <ArticleMetadata article={article} />
        <Link className="btn pr" href={`/blog/${article.slug}`}>
          {article.status === "published"
            ? "Read Article"
            : "Read Sample Article"}{" "}
          <Icon name="arrow" size={16} />
        </Link>
      </div>
    </article>
  );
}

export function ArticleMetadata({ article }: { article: Article }) {
  return (
    <span className="bmeta">
      <span>
        <Icon name="calendar" size={14} />
        {formatArticleDate(article.publishedAt)}
      </span>
      <span>
        <Icon name="clock" size={14} />
        {getArticleReadingTime(article)} min read
      </span>
    </span>
  );
}

export function BlogEmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="es blog-empty">
      <span className="ei">
        <Icon name="search" size={28} />
      </span>
      <h3>No articles found</h3>
      <p>Try a different search term or explore another category.</p>
      <div className="bs">
        <button className="btn pr" onClick={onReset}>
          Clear Filters
        </button>
      </div>
    </div>
  );
}

export function BlogPagination({
  currentPage,
  pageCount,
  onPage,
}: {
  currentPage: number;
  pageCount: number;
  onPage: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav className="bpg" aria-label="Article pagination">
      <button
        className="btn"
        disabled={currentPage === 1}
        onClick={() => onPage(currentPage - 1)}
      >
        <Icon name="arrow" className="back-arrow" size={16} />
        Previous
      </button>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map(
        (page) => (
          <button
            className={`btn ${page === currentPage ? "pr" : ""}`}
            aria-current={page === currentPage ? "page" : undefined}
            aria-label={`Page ${page}`}
            onClick={() => onPage(page)}
            key={page}
          >
            {page}
          </button>
        ),
      )}
      <button
        className="btn"
        disabled={currentPage === pageCount}
        onClick={() => onPage(currentPage + 1)}
      >
        Next
        <Icon name="arrow" size={16} />
      </button>
    </nav>
  );
}

export function ArticleCoverArt({
  cover,
  color,
  label,
  imageSrc,
  imageAlt,
  sizes = "(max-width: 760px) 100vw, 50vw",
  preload = false,
}: {
  cover: ArticleCover;
  color: string;
  label: string;
  imageSrc?: string;
  imageAlt?: string;
  sizes?: string;
  preload?: boolean;
}) {
  if (imageSrc) {
    return (
      <Image
        className="bth"
        src={imageSrc}
        alt={imageAlt ?? `${label} article illustration`}
        width={1600}
        height={900}
        sizes={sizes}
        preload={preload}
      />
    );
  }
  const symbol: Record<ArticleCover, string> = {
    json: "{ }",
    minify: "{…}",
    errors: "!",
    count: "Aa",
    seo: "SEO",
    canonical: "↗",
    tools: "++",
    writing: "✎",
    slug: "/url",
    workflow: "✓",
  };
  return (
    <svg
      className="bth"
      viewBox="0 0 400 225"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${label} article illustration`}
    >
      <rect width="400" height="225" fill="var(--sub)" />
      <circle cx="350" cy="30" r="70" fill={color} opacity=".12" />
      <circle cx="40" cy="210" r="56" fill="#8B5CF6" opacity=".1" />
      <rect
        x="62"
        y="38"
        width="276"
        height="150"
        rx="16"
        fill="var(--card)"
        stroke="var(--bd)"
        strokeWidth="2"
      />
      <rect
        x="62"
        y="38"
        width="276"
        height="34"
        rx="16"
        fill={color}
        opacity=".12"
      />
      <circle cx="84" cy="55" r="5" fill={color} />
      <circle cx="101" cy="55" r="5" fill={color} opacity=".5" />
      <text
        x="200"
        y="137"
        textAnchor="middle"
        fill={color}
        fontSize={cover === "slug" ? 30 : 48}
        fontWeight="700"
        fontFamily="var(--font-heading), sans-serif"
      >
        {symbol[cover]}
      </text>
      <rect
        x="126"
        y="158"
        width="148"
        height="8"
        rx="4"
        fill={color}
        opacity=".28"
      />
    </svg>
  );
}

function formatArticleDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}
