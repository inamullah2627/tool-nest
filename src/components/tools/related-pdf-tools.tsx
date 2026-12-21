import Link from "next/link";
import { liveTools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
export function RelatedPdfTools({
  converter,
}: {
  converter: "pdf-to-jpg" | "jpg-to-pdf";
}) {
  const related = [converter, "pdf-merger"];
  return (
    <section className="tool-section">
      <div className="wrap">
        <div className="sh jpg-related-heading">
          <h2>Related PDF Tools</h2>
          <Link className="btn" href="/tools/category/pdf">
            View All PDF Tools
          </Link>
        </div>
        <div className="tg jpg-related-grid">
          {related.map((slug) => {
            const live = liveTools.find((item) => item.slug === slug);
            if (!live) return null;
            return (
              <ExactToolCard
                key={slug}
                tool={live}
                detailedIcon
                contextualLinkName
                showGroup
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
