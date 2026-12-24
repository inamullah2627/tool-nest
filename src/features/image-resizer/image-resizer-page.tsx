import { RelatedImageTools } from "@/components/tools/related-image-tools";
import { Icon } from "@/components/design/icon";

import Link from "next/link";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { FaqSection } from "@/components/shared/faq-section";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { tools } from "@/data/tools";
import { Workspace } from "./workspace";
const tool = tools.find((t) => t.slug === "image-resizer")!;
const steps = [
  [
    "upload",
    "Add images",
    "Drop your photos into the upload area or select them from your device.",
  ],
  [
    "sliders",
    "Choose a size",
    "Enter a width or height in pixels, choose a preset or set a percentage.",
  ],
  [
    "eye",
    "Check dimensions",
    "Review the target next to each filename. Select Apply resize to compare the previews.",
  ],
  [
    "download",
    "Download results",
    "Save each image separately or download multiple results in one ZIP.",
  ],
] as const;
const features = [
  [
    "maximize",
    "1920 × 1080",
    "Use this widescreen preset for a Full HD slide or video thumbnail.",
  ],
  [
    "image",
    "1080 × 1080",
    "Choose this preset for square product photos or social posts.",
  ],
  [
    "sliders",
    "1200 × 800",
    "For a 3:2 photo, enter a width of 1200 with the aspect ratio locked.",
  ],
] as const;
const guide = [
  [
    "What is an image resizer?",
    "An image resizer changes how many pixels make up a picture. A 2400 × 1600 photo resized to 1200 × 800 has half as many pixels along each edge and a quarter as many overall.",
  ],
  [
    "Resize an image by pixels",
    "For a banner with a fixed width, leave Lock aspect ratio on and enter the width. The height adjusts automatically. Both exact presets unlock the ratio, so a square photo can look stretched on a widescreen slide.",
  ],
  [
    "Resize an image by percentage",
    "Choose 50% to halve both sides or enter a custom value like 62.5%. Each side rounds to the nearest whole pixel.",
  ],
  [
    "How to resize multiple images at once",
    "Select up to 20 images per batch. With the ratio locked, the last side you edit sets the same width or height for every photo. Percentage mode scales each photo from its own dimensions. Select a filename to inspect its preview.",
  ],
  [
    "How resizing affects image quality",
    "Shrinking removes fine detail. Enlarging fills in new pixels and can soften edges. Repeated JPEG or WebP exports can introduce artifacts, so start each edit from the original.",
  ],
  [
    "Supported formats and limits",
    "Use static JPG, JPEG, PNG or WebP files. The limits are 20 MiB per image and 100 MiB for the entire batch. Originals and results must fit within 50 megapixels and 16,384 pixels per side. Browser memory can impose lower limits. Try smaller batches if an export fails.",
  ],
] as const;
const faq = [
  [
    "Can I resize a photo online for free?",
    "Yes. Processing runs locally in your browser without an account or server upload.",
  ],
  [
    "How do I resize an image to 1920 × 1080?",
    "In Pixels mode choose 1920 × 1080 and select Apply resize. A 16:9 original fits this preset without stretching.",
  ],
  [
    "Can I resize an image without losing quality?",
    "There is no guarantee. Keep the aspect ratio locked to avoid distortion, avoid enlarging small originals and check fine details in the downloaded file.",
  ],
  [
    "Will the image format change?",
    "Exports keep the input format. If your browser cannot encode that format, the tool reports an error. Camera metadata may be removed.",
  ],
] as const;
export function ImageResizerPage() {
  return (
    <ToolPageLayout
      tool={tool}
      icon="maximize"
      heading="Free Online Image Resizer"
      description="Use this free online image resizer to change JPG, PNG and WebP dimensions by pixels or percentage. Preview each photo and download your results."
    >
      <Workspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Resize an Image</h2>
          </div>
          <div className="steps s4">
            {steps.map(([icon, title, text], i) => (
              <div className="st" key={title}>
                <div className="nm">
                  <Icon name={icon} size={28} />
                  <b>0{i + 1}</b>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Common Image Dimensions</h2>
          </div>
          <div className="fcg f3">
            {features.map(([icon, title, text]) => (
              <article className="tc" key={title}>
                <span className="cico">
                  <Icon name={icon} size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Image Resizing</h2>
            {guide.map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
            <div className="callout">
              <Icon name="image" size={20} />
              <p>
                Resizing changes an image’s width and height in pixels.
                Compression primarily reduces its file size in KB or MB. Use{" "}
                <Link href="/tools/image-compressor">Image Compressor</Link>{" "}
                when you need to meet a specific KB or MB limit.
              </p>
            </div>
          </div>
        </div>
      </section>
      <RelatedImageTools current={tool.slug} />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Image Resizer FAQs</h2>
          </div>
          <JsonLd data={buildFaqPageSchema(faq)} />
          <FaqSection items={faq} />
        </div>
      </section>
      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <span className="mono-d category-mono-left">1:1</span>
            <span className="mono-d category-mono-right">16:9</span>
            <h2>Explore More Free Tools</h2>
            <p>
              Prepare photos, convert documents and edit text in your browser.
            </p>
            <Link className="btn w" href="/tools">
              Explore All Tools
            </Link>
            <Link className="sl" href="/tools/category/image">
              Browse Image Tools
            </Link>
          </div>
        </div>
      </section>
    </ToolPageLayout>
  );
}
