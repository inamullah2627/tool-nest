import Link from "next/link";
import { getToolGuides } from "@/lib/blog/tool-guides";

export function ToolGuideLink({
  toolSlug,
  alreadyLinked,
}: {
  toolSlug: string;
  alreadyLinked?: string;
}) {
  const guide = getToolGuides(toolSlug).find(
    (article) => article.slug !== alreadyLinked,
  );
  if (!guide) return null;
  return (
    <>
      {" "}Read the guide{" "}
      <Link className="category-guide" href={`/blog/${guide.slug}`}>
        {guide.title}
      </Link>
      .
    </>
  );
}
