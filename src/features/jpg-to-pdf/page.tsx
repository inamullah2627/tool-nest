import Link from "next/link";
import { Icon } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { liveTools, plannedCategoryTools, tools } from "@/data/tools";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { ExactToolCard } from "@/features/home/react-home-page";
import { Workspace } from "./workspace";

const tool = tools.find((t) => t.slug === "jpg-to-pdf")!;

const features = [
  [
    "layers",
    "One PDF, one page per photo",
    "Group receipts, handwritten notes or document scans in a single file. The number beside each thumbnail is its page number.",
  ],
  [
    "swap",
    "Reorder and rotate",
    "Drag a photo or use the arrow buttons to move it. Select Rotate to turn it clockwise in 90-degree steps.",
  ],
  [
    "sliders",
    "Choose a print layout",
    "Use A4, A3, Letter or Legal paper in portrait or landscape. Leave a margin of 6, 12 or 20 mm, or choose None.",
  ],
  [
    "image",
    "Adjust JPEG quality",
    "Choose High for fine print or try Medium or Low when you need a smaller file. Check the downloaded copy before sharing it.",
  ],
  [
    "shieldCheck",
    "Keep photos on your device",
    "Your browser reads the images and builds the PDF locally. You can remove a photo from the list without changing the original.",
  ],
  [
    "check",
    "No account required",
    "Convert JPG to PDF free of charge and download the finished document without signing up.",
  ],
] as const;

const faq = [
  [
    "Is JPG to PDF free to use?",
    "Yes. You can create and download your PDF without paying or creating an account.",
  ],
  [
    "How do I convert a single JPG to PDF?",
    "Select Images, choose one photo and select Convert to PDF. When the PDF is ready, select Download PDF to save it.",
  ],
  [
    "Does a JPG to PDF merge put all the photos on one page?",
    "Each photo gets its own page in the same PDF. For example, adding the front and back of a receipt creates a two-page document.",
  ],
  [
    "Can I use JPEG, PNG or HEIC files?",
    "JPG and JPEG are both supported. For PNG, WebP or HEIC photos, export a JPEG copy first. Changing the filename extension alone will not convert the image.",
  ],
  [
    "Will JPEG to PDF conversion affect quality?",
    "The converter re-encodes each photo. Fine details may change, especially at lower quality settings. Start with a clear photo and use High for small text.",
  ],
  [
    "Are my images uploaded when I convert JPG to PDF online?",
    "No. Conversion takes place in the active browser tab. Download your PDF before closing or refreshing the page.",
  ],
  [
    "How many images can I add?",
    "Add up to 20 images per PDF, up to 20 MB each. Each image must be 50 megapixels or smaller, with neither side longer than 16,384 pixels. If memory runs low, try a smaller batch.",
  ],
] as const;
const related = ["pdf-to-jpg", "pdf-merger", "pdf-compressor", "pdf-splitter"];
const plannedIcons = {
  Image: "image",
  Minimize2: "min",
  Scissors: "scissors",
} as const;
export function JpgToPdfPage() {
  return (
    <ToolPageLayout
      tool={tool}
      icon="file"
      heading="Free Online JPG to PDF Converter"
      description="Convert JPG to PDF online with one photo or a set of scanned pages. Arrange your images, choose a page size and download the finished document directly from your browser."
      trustItems={[
        "Free to Use",
        "No Registration Required",
        "Browser-Based Processing",
      ]}
    >
      <Workspace />
      <div className="wrap">
        <p className="pdf-privacy">
          <Icon name="shieldCheck" size={20} />
          Your images stay on your device. SpiffyTool creates the PDF in your
          browser.
        </p>
      </div>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Convert JPG to PDF</h2>
          </div>
          <div className="steps">
            {(
              [
                [
                  "upload",
                  "Choose your photos",
                  "Drag JPG or JPEG files into the image to PDF converter, or select them from your device.",
                ],
                [
                  "list",
                  "Arrange the pages",
                  "Drag photos into order or use the arrows. Rotate sideways scans and adjust the margins.",
                ],
                [
                  "download",
                  "Save your PDF",
                  "Select Convert to PDF, then download the document and check the page order.",
                ],
              ] as const
            ).map(([icon, title, body], i) => (
              <div className="st" key={title}>
                <div className="nm">
                  <Icon name={icon} size={28} />
                  <b>0{i + 1}</b>
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Why Use This JPG to PDF Converter</h2>
          </div>
          <div className="features-grid">
            {features.map(([icon, title, body]) => (
              <article className="feature-card" key={title}>
                <span className="cico">
                  <Icon name={icon} />
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2 id="image-fit-options">What the Image Fit Options Mean</h2>
          </div>
          <div className="tblw">
            <table className="stbl" aria-labelledby="image-fit-options">
              <thead>
                <tr>
                  <th scope="col">Setting</th>
                  <th scope="col">What happens on the page</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Fit entire image</td>
                  <td>
                    Shows the whole photo inside the margins. You may see blank
                    space above or beside it. Use this for receipts so the date
                    and total stay visible.
                  </td>
                </tr>
                <tr>
                  <td>Fill and crop</td>
                  <td>
                    Fills the area inside the margins without stretching the
                    photo. The converter crops opposite edges when the photo and
                    page have different proportions.
                  </td>
                </tr>
                <tr>
                  <td>Fit to image</td>
                  <td>
                    Choose this under Page size to match each page to its photo.
                    A landscape photo can follow a portrait scan without
                    cropping. The page dimensions can vary throughout the PDF.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Understanding JPG to PDF Conversion</h2>
          </div>
          <div className="pdf-education">
            <h3>What this JPG to PDF converter does</h3>
            <p>
              The image to PDF converter places each photo on a separate page. A
              photo of a handwritten note stays an image, so the words in it
              will not become searchable or editable text.
            </p>
            <h3>How to combine images into PDF files</h3>
            <p>
              For an expense report, put the cover sheet first and arrange the
              receipts by date. Rotate sideways photos and choose Fit entire
              image so the totals stay visible. Select Convert to PDF once for
              the whole set. Check the page count, then download the file.
            </p>
            <p>
              To make a separate PDF for another month, save the first file and
              select Convert another set. To change the current document, choose
              Edit and convert again.
            </p>
            <h3>Supported formats</h3>
            <p>
              Use photos, scans or screenshots saved as .jpg or .jpeg. If your
              scans are already PDFs, use{" "}
              <Link href="/tools/pdf-merger">PDF Merger</Link> to combine them
              directly.
            </p>
            <h3>Limits and image quality</h3>
            <p>
              You can add up to 20 photos of up to 20 MB each. A small JPEG can
              still take a lot of memory when your browser opens it. If
              conversion fails, remove the largest photos or split the set into
              smaller groups.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                For printed forms, choose the paper size you plan to use and
                leave room for printer margins. Check the signature and all four
                corners in the downloaded PDF.
              </p>
            </div>
          </div>
        </div>
      </section>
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
              if (live)
                return (
                  <ExactToolCard
                    key={slug}
                    tool={live}
                    detailedIcon
                    contextualLinkName
                    showGroup
                  />
                );
              const planned = plannedCategoryTools.find(
                (item) => item.slug === slug,
              );
              if (!planned) return null;
              const icon =
                plannedIcons[planned.iconKey as keyof typeof plannedIcons] ??
                "file";
              return (
                <article className="tc" key={slug}>
                  <div className="top">
                    <span className="cico">
                      <Icon name={icon} />
                    </span>
                    <span className="soon">Coming Soon</span>
                  </div>
                  <h3>{planned.name}</h3>
                  <p>{planned.shortDescription}</p>
                  <span className="cat">{planned.group}</span>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <JsonLd data={buildFaqPageSchema(faq)} />
          <div className="sh c">
            <h2>JPG to PDF FAQs</h2>
          </div>
          <div className="faq pdf-faq">
            {faq.map(([q, a]) => (
              <details className="qi" key={q}>
                <summary>
                  {q}
                  <Icon name="plus" size={20} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <h2>Explore More PDF Tools</h2>
            <p>
              Combine your new PDF with an existing report or explore other
              browser tools.
            </p>
            <Link className="btn w" href="/tools/category/pdf">
              Explore PDF Tools
            </Link>
            <Link className="sl" href="/tools">
              View All Tools
            </Link>
          </div>
        </div>
      </section>
    </ToolPageLayout>
  );
}
