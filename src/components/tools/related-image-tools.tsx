import Link from "next/link";
import { liveTools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";

export function RelatedImageTools({ current }: { current: string }) {
  const related = [
    ...liveTools.filter(
      (tool) => tool.category === "image" && tool.slug !== current,
    ),
    ...liveTools.filter((tool) =>
      ["jpg-to-pdf", "pdf-to-jpg"].includes(tool.slug),
    ),
  ].slice(0, 4);

  return (
    <section className="tool-section">
      <div className="wrap">
        <div className="related-heading">
          <div className="sh">
            <h2>Related Image Tools</h2>
          </div>
          <Link href="/tools/category/image" className="btn">
            View All Image Tools
          </Link>
        </div>
        <div className="fcg">
          {related.map((item) => (
            <ExactToolCard tool={item} detailedIcon key={item.id} />
          ))}
        </div>
      </div>
    </section>
  );
}
