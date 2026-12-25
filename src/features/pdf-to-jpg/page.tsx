import Link from "next/link";
import { ToolGuideLink } from "@/components/tools/tool-guide-link";
import { FaqSection } from "@/components/shared/faq-section";
import { Icon } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { RelatedPdfTools } from "@/components/tools/related-pdf-tools";
import { tools } from "@/data/tools";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { Workspace } from "./workspace";

const tool = tools.find((item) => item.slug === "pdf-to-jpg")!;
const steps = [
  [
    "upload",
    "Choose a PDF",
    "Drop a PDF into the upload area or select Browse PDF to open a file on your device.",
  ],
  [
    "check",
    "Select pages and settings",
    "Keep all pages or deselect the ones you don’t need. Choose a resolution and adjust JPEG quality.",
  ],
  [
    "download",
    "Save your images",
    "Select Convert selected pages. Download each JPG separately or save the complete set as a ZIP file.",
  ],
] as const;
const features = [
  [
    "eye",
    "Preview each page",
    "Check page thumbnails before converting a long report or slide deck.",
  ],
  [
    "list",
    "Choose individual pages",
    "Use Deselect all, then check the pages you want. Your selection carries across preview screens.",
  ],
  [
    "sliders",
    "Set the resolution",
    "Choose 72, 150 or 300 DPI to control pixel dimensions for sharing or printing.",
  ],
  [
    "image",
    "Adjust JPEG quality",
    "Set quality from 50% to 100%. Lower settings can reduce file size but may blur small text.",
  ],
  [
    "download",
    "Download a ZIP",
    "Save all converted pages together. Numbered filenames keep the original page order.",
  ],
  [
    "shieldCheck",
    "Convert privately",
    "Your browser creates the JPG files on your device without an account or file upload to a server.",
  ],
] as const;
const faq = [
  [
    "Is this PDF to JPG converter free?",
    "Yes. You can convert PDF to JPG online for free without signing up.",
  ],
  [
    "Can I save just one PDF page as a JPG?",
    "Choose Deselect all, check the page you need and select Convert selected pages. Use Download JPG under the resulting image.",
  ],
  [
    "How do I download all pages at once?",
    "Choose Select all before conversion. Download all as ZIP packages the converted JPG images in a single archive.",
  ],
  [
    "Does the converter extract original photos from a PDF?",
    "Each JPG shows the complete page, including its text and graphics. Embedded photos stay in their positions on the page.",
  ],
  [
    "Which resolution should I choose?",
    "Start at 150 DPI. For printed pages, try 300 DPI. If a large page fails, choose a lower resolution and try again.",
  ],
  [
    "Can I convert a password-protected PDF?",
    "Use an unlocked copy you have permission to open. This tool does not accept passwords.",
  ],
  [
    "Are my PDF files uploaded?",
    "No. Your PDF and converted images stay in your browser. Save the images you need before closing the tab.",
  ],
] as const;
export function PdfToJpgPage() {
  return (
    <ToolPageLayout
      tool={tool}
      icon="image"
      heading="Free Online PDF to JPG Converter"
      description="Convert PDF to JPG in your browser. Preview pages, choose the ones you need and download individual images or a ZIP file."
      trustItems={[
        "Free to Use",
        "No Registration Required",
        "Browser-Based Processing",
      ]}
    >
      <Workspace />
      <div className="wrap">
        <p className="pdf-privacy">
          <Icon name="shieldCheck" />
          Your PDF stays on your device. SpiffyTool converts pages in your
          browser.
        </p>
      </div>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Convert PDF to JPG</h2>
          </div>
          <div className="steps">
            {steps.map(([icon, title, text], i) => (
              <div key={title} className="st">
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
            <h2>Why Use This PDF to JPG Converter</h2>
          </div>
          <div className="features-grid">
            {features.map(([icon, title, text]) => (
              <article className="feature-card" key={title}>
                <span className="cico">
                  <Icon name={icon} />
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
          <div className="sh c">
            <h2 id="dpi-guide">Quality and Resolution Guidance</h2>
          </div>
          <div className="tblw">
            <table className="stbl" aria-labelledby="dpi-guide">
              <thead>
                <tr>
                  <th scope="col">Resolution</th>
                  <th scope="col">Letter page size</th>
                  <th scope="col">Best for</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [72, "612 × 792", "Quick previews and messaging"],
                  [150, "1,275 × 1,650", "Reading documents on screen"],
                  [300, "2,550 × 3,300", "Printing and fine detail"],
                ].map(([dpi, px, use]) => (
                  <tr key={dpi}>
                    <td>{dpi} DPI</td>
                    <td>{px} px</td>
                    <td>{use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Understanding PDF to JPG Conversion</h2>
          </div>
          <div className="pdf-education">
            <h3>What happens to a PDF page?</h3>
            <p>
              This PDF to image converter renders each selected page as a
              separate JPEG. Text becomes part of the picture, links stop being
              clickable and transparent areas appear white. Keep your PDF if you
              need searchable text.
            </p>
            <h3>How to save PDF pages as JPG images</h3>
            <p>
              To share slides 2 and 5, deselect all pages and check those two
              thumbnails. The filenames end in page-002.jpg and page-005.jpg so
              you can match them to the source. To combine images again, use{" "}
              <Link href="/tools/jpg-to-pdf">JPG to PDF</Link>.
              <ToolGuideLink toolSlug={tool.slug} />
            </p>
            <h3>File limits and image quality</h3>
            <p>
              Choose one PDF of up to 50 MiB and 200 pages. Each output image
              can contain up to 16 million pixels with a maximum side of 8,192
              pixels. The combined JPG limit is 150 MiB per conversion. For
              large drawings, reduce the DPI or convert fewer pages at once.
            </p>
            <div className="callout">
              <Icon name="info" />
              <p>
                Doubling the DPI creates four times as many pixels. A higher
                resolution can sharpen text drawn by the PDF, but it cannot
                restore detail missing from a scan.
              </p>
            </div>
          </div>
        </div>
      </section>
      <RelatedPdfTools converter="jpg-to-pdf" />
      <section className="tool-section">
        <div className="wrap">
          <JsonLd data={buildFaqPageSchema(faq)} />
          <div className="sh c">
            <h2>PDF to JPG FAQs</h2>
          </div>
          <FaqSection items={faq} variant="pdf" />
        </div>
      </section>
      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <h2>Explore More PDF Tools</h2>
            <p>
              Turn photos into a PDF or merge documents before converting pages.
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
