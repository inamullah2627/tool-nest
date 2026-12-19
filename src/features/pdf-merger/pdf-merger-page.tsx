import Link from "next/link";
import { Icon } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { plannedCategoryTools, tools } from "@/data/tools";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { PdfMergerWorkspace } from "./pdf-merger-workspace";

const tool = tools.find((item) => item.slug === "pdf-merger")!;
const steps = [
  [
    "upload",
    "Select Your PDF Files",
    "Choose two or more PDFs or drag them into the upload area.",
  ],
  [
    "list",
    "Arrange Your Documents",
    "Set the document order, choose pages, and adjust rotation if needed.",
  ],
  [
    "download",
    "Merge and Download",
    "Merge the selected pages, then preview or download the result.",
  ],
] as const;

const features = [
  [
    "layers",
    "Merge Multiple PDF Files",
    "Combine up to 20 PDF documents into one file.",
  ],
  [
    "swap",
    "Drag-and-Drop File Reordering",
    "Drag documents into order or use the keyboard-accessible move buttons.",
  ],
  [
    "list",
    "Custom Page Selection",
    "Choose all pages, a custom range, or only odd or even pages.",
  ],
  [
    "eye",
    "PDF Preview and Rotation",
    "Preview the source or merged PDF and adjust rotation for each source.",
  ],
  [
    "file",
    "Preserve Original Page Sizes",
    "Combine pages of different sizes without resizing them.",
  ],
  [
    "shieldCheck",
    "Browser-Based Processing",
    "Inspect, preview, and merge PDFs without uploading them to a processing server.",
  ],
] as const;

const planned = plannedCategoryTools.filter(
  (item) =>
    item.category === "pdf" &&
    !tools.some(
      (entry) =>
        entry.slug === item.slug &&
        entry.implementationStatus === "operational",
    ),
);

export const pdfMergerFaq = [
  [
    "What is a PDF merger?",
    "A PDF merger takes pages from separate PDF files and puts them into one document. You can combine complete files or keep only the pages you need from each.",
  ],
  [
    "How do I combine multiple PDF files into one document?",
    "Add at least two PDFs, put the source files in order, and check the Merge Summary. Select Merge PDFs, then preview or download the new file.",
  ],
  [
    "Can I merge PDF files online for free without an account?",
    "Yes. SpiffyTool’s PDF merger is free to use and requires no registration.",
  ],
  [
    "How many PDF files and pages can I merge at once?",
    "Add 2–20 PDFs. Each can contain up to 1,000 original pages and be up to 25 MiB. The full batch can contain up to 3,000 original pages and 100 MiB.",
  ],
  [
    "Can I change the order of PDF documents before merging?",
    "Yes. Drag the document rows, use their move buttons, or sort by filename, size, or original page count. Reverse Order flips the document list.",
  ],
  [
    "Can I merge only selected pages from each PDF?",
    "Yes. Open Page selection on any document and choose a custom range, Odd Pages, or Even Pages. Other documents can keep their own settings.",
  ],
  [
    "How do custom PDF page ranges work?",
    "Use commas between page numbers and an ASCII hyphen for an ascending range. The selection 3,1,5,3 produces pages 3, 1, and 5 in that order. Repeated pages are included once.",
  ],
  [
    "Can I merge only odd or even PDF pages?",
    "Yes. Counting starts at page 1 in each source, regardless of any printed page numbers or custom PDF labels. A one-page document has no even pages.",
  ],
  [
    "Can I rotate PDF pages before merging?",
    "Yes. Each rotation adds a 90-degree turn to all selected pages from that document. The original file remains untouched.",
  ],
  [
    "Does merging PDFs reduce document quality?",
    "SpiffyTool copies PDF pages without converting them to images. This keeps existing text and graphics as PDF content. Document-level features can change or be lost.",
  ],
  [
    "Can I combine PDFs with different page sizes?",
    "Yes. Portrait, landscape, and other page sizes can coexist in the output. The merger keeps the original page dimensions.",
  ],
  [
    "Can I merge password-protected PDF files?",
    "No. Encrypted and password-protected PDFs are unsupported. Use an unencrypted source that you are authorized to use.",
  ],
  [
    "Will merging PDFs reduce their file size?",
    "The output may be larger or smaller than the combined inputs. The result depends on the pages and resources copied into the new PDF.",
  ],
  [
    "Are forms, bookmarks and digital signatures preserved?",
    "Interactive forms, bookmarks, and internal links may be lost or stop working. A newly generated PDF cannot be relied upon to preserve the validity of an original digital signature.",
  ],
  [
    "Are my PDF files uploaded to a server?",
    "No. File inspection, preview, and merging run in your browser. Downloading saves the result from that browser session to your device.",
  ],
  [
    "Can I merge PDFs on my phone without Adobe Acrobat?",
    "Yes, with a supported browser and enough memory for the batch. Try fewer or smaller PDFs if previewing or merging a large batch is slow.",
  ],
] as const;

export function PdfMergerPage() {
  return (
    <ToolPageLayout
      tool={tool}
      icon="layers"
      heading="Free Online PDF Merger"
      description="Use this free PDF merger to combine two or more documents in the order you choose. Keep entire files or pick the pages you need, then preview and download a single PDF. SpiffyTool reads and merges the files in your browser without uploading them to a processing server."
      trustItems={[
        "Free to Use",
        "No Registration Required",
        "Browser-Based Processing",
      ]}
    >
      <PdfMergerWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Merge PDF Files Online</h2>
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
          <div className="pdf-education">
            <ol>
              <li>
                Add at least two supported PDF documents from your device.
              </li>
              <li>
                Arrange the source documents in the order you want them to
                appear.
              </li>
              <li>
                Choose all pages, a custom range, odd pages, or even pages for
                each source.
              </li>
              <li>
                Apply any rotation and set the output filename or optional PDF
                metadata.
              </li>
              <li>
                Open a source preview if you need to check its page numbers or
                orientation.
              </li>
              <li>Select Merge PDFs and wait for the result.</li>
              <li>Preview the merged PDF or download it to your device.</li>
            </ol>
            <p>
              On a Mac, you can also{" "}
              <Link href="/blog/how-to-combine-pdf-files-on-mac">
                combine PDFs in Preview
              </Link>{" "}
              by dragging individual pages into place.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>PDF Merger Features</h2>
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
          <div className="pdf-education">
            <h2>Combine Multiple PDF Files into One Document</h2>
            <p>
              The document at the top of the list contributes its selected pages
              first. Each source then contributes its own selection, in order.
              Check the document order and total selected pages in Merge Summary
              before you combine the files. Give the result a recognizable
              filename if you plan to send it or file it alongside the
              originals.
            </p>
            <h2>Merge Selected PDF Pages and Custom Page Ranges</h2>
            <p>
              Choose Custom Page Range for a source and enter page numbers such
              as <code>1-4, 8, 10-12</code>. Ranges include both endpoints. The
              merger follows the order you enter, so <code>3,1,5,3</code> adds
              pages 3, 1, and 5. A page is kept at its first occurrence, even if
              two ranges overlap. An invalid entry blocks the whole selection
              until corrected.
            </p>
            <p>
              Odd and even selections count physical page positions from the
              start of each PDF. If a document has just one page, choose All
              Pages or Odd Pages to include it.
            </p>
            <h2>Reorder, Sort and Rotate PDF Documents</h2>
            <p>
              Drag a document row or use the move buttons. On the reorder
              handle, press <kbd>Alt</kbd> with the Up or Down arrow. Sorting
              works well for consistently named files, and Reverse Order flips
              the current document list. Use the rotation buttons if a scan came
              in sideways. A rotation applies to all selected pages from that
              source.
            </p>
            <h2>Preview Your PDFs Before and After Merging</h2>
            <p>
              The source preview browses the whole document, which helps you
              find the physical page numbers for a range. Use Previous, Next,
              and zoom to inspect a page. After merging, open Preview Merged PDF
              to check the final order and orientation before downloading.
              Fullscreen is available in browsers that support it.
            </p>
            <h2>Merge PDF Files Without Uploading</h2>
            <p>
              SpiffyTool reads, previews, and combines your documents in the
              active browser tab. The merger does not send PDF content to a
              processing service or save a document history. Keep your original
              files and download the result before closing the workspace.
            </p>
            <h2>Does Merging PDFs Affect Document Quality?</h2>
            <p>
              The merger copies PDF pages as PDF content. Existing text, vector
              artwork and images stay in their page format, and mixed page sizes
              keep their original dimensions. The result is a new PDF.
              Bookmarks, form behavior, internal links, attachments,
              accessibility tags and original metadata can be lost. Keep the
              original when you need its signatures or document-level features.
            </p>
            <p>
              You can set a new title, author, subject, and keywords under
              Document Metadata. These values describe the downloaded PDF. The
              merger can produce a larger or smaller file depending on the pages
              and resources it copies.
            </p>
            <h2>PDF Merger Limits and Supported Files</h2>
            <p>
              Add at least two and up to 20 readable PDFs. Each file can be up
              to 25 MiB and contain up to 1,000 original pages. The combined
              limit is 100 MiB and 3,000 original pages, even when you select
              only a few pages to copy.
            </p>
            <p>
              Empty, zero-page, encrypted and unreadable PDFs are rejected.
              Large scans and complex documents can take longer or need more
              memory, especially on a phone.
            </p>
            <h2>Practical PDF Merging Examples</h2>
            <h3>Put monthly invoices in order</h3>
            <p>
              Place January, February, then March in the list and leave each on
              All Pages. The result follows that sequence, even if the files
              arrived in a different order.
            </p>
            <h3>Add selected appendix pages</h3>
            <p>
              Put the report first and choose <code>1-4</code>. Put the appendix
              second and choose <code>2,5,6</code>. The result has seven pages,
              with four report pages followed by the three appendix pages.
            </p>
            <h3>Bring a specific page to the front</h3>
            <p>
              Use <code>3,1,5,3</code> on a five-page source to lead with page
              3, then follow it with pages 1 and 5. The second appearance of
              page 3 is ignored.
            </p>
            <h3>Choose odd and even pages from separate files</h3>
            <p>
              For two four-page sources, choose Odd Pages on the first and Even
              Pages on the second. The result contains pages 1 and 3 from the
              first, then pages 2 and 4 from the second.
            </p>
            <h3>Pair a portrait scan with a landscape diagram</h3>
            <p>
              Rotate the source with the sideways scan if needed. The two pages
              can keep different dimensions in the same PDF, so the diagram need
              not be resized to match the scan.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <JsonLd data={buildFaqPageSchema(pdfMergerFaq)} />
          <div className="sh c">
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="faq pdf-faq">
            {pdfMergerFaq.map(([question, answer], index) => (
              <details className="qi" key={question} open={index === 0}>
                <summary>
                  {question}
                  <Icon name="plus" size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      {planned.length > 0 && (
        <section className="tool-section">
          <div className="wrap">
            <div className="related-heading">
              <div className="sh">
                <h2>Related PDF Tools</h2>
              </div>
              <Link className="btn" href="/tools/category/pdf">
                View PDF Tools
              </Link>
            </div>
            <div className="pdf-related-grid">
              {planned.map((item) => (
                <article className="tc" key={item.id}>
                  <div className="top">
                    <span className="cico">
                      <Icon name="file" />
                    </span>
                    <span className="soon">Coming Soon</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.shortDescription}</p>
                  <span className="cat">{item.group}</span>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <h2>Explore SpiffyTool</h2>
            <p>Find the PDF Merger and see which PDF utilities are planned.</p>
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
