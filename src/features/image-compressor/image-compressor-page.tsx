"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ImageCompressorWorkspace } from "./image-compressor-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

const tool = tools.find((item) => item.slug === "image-compressor")!;
const features: Array<[IconName, string, string]> = [
  [
    "zap",
    "Real Image Compression",
    "Native browser encoders reduce JPG and WebP size with adjustable quality.",
  ],
  [
    "layers",
    "Batch Processing",
    "Compress up to 20 images sequentially with progress, cancellation and retry.",
  ],
  [
    "image",
    "Format Conversion",
    "Convert between JPG, PNG and WebP with matching MIME types and filenames.",
  ],
  [
    "maximize",
    "Optional Resizing",
    "Resize with aspect-ratio control and prevent accidental upscaling.",
  ],
  [
    "eye",
    "Before & After Preview",
    "Inspect the actual encoded result with comparison, zoom and fullscreen controls.",
  ],
  [
    "shieldCheck",
    "Browser-Local Processing",
    "Image processing runs in the current page without a compression API upload.",
  ],
];
const faqs = [
  [
    "What is an image compressor?",
    "An image compressor reduces an image file's byte size by re-encoding it, lowering lossy quality, changing dimensions or combining those methods. Compression does not necessarily change the displayed dimensions.",
  ],
  [
    "How do I compress an image online for free?",
    "Select or drag in an image, choose Quality or Target Size, adjust any optional format or resize settings, and select Compress Image. You can inspect the actual result before downloading it.",
  ],
  [
    "Which image formats can I compress?",
    "SpiffyTool accepts static JPG, JPEG, PNG and WebP files when the browser can decode them. GIF, SVG, AVIF, HEIC, BMP and animated images are not supported by this compressor.",
  ],
  [
    "How can I reduce image size in KB or MB?",
    "Choose Target Size and enter a value in KB or MB. SpiffyTool uses 1 KB = 1,024 bytes and 1 MB = 1,048,576 bytes, then tests bounded JPG or WebP quality levels. The requested size is best effort, not guaranteed.",
  ],
  [
    "Can I compress an image to 50KB?",
    "You can request 50 KB in Target Size mode. Success depends on the image, dimensions, format and browser encoder. If quality alone cannot reach 50 KB, reducing the dimensions may help.",
  ],
  [
    "Can I compress images without losing quality?",
    "PNG re-encoding can preserve decoded pixel values when dimensions are unchanged, but original metadata and file structure may change. JPG and normal WebP quality compression are lossy, so some information is discarded.",
  ],
  [
    "What does the image quality percentage mean?",
    "It is a value passed to the browser's JPG or WebP encoder. A 75% quality setting does not promise a 25% file-size reduction, and different browsers can produce different bytes.",
  ],
  [
    "Why is my compressed PNG sometimes larger?",
    "Canvas does not expose a PNG quality control or dedicated palette optimizer. A re-encoded PNG can therefore be larger than an already optimized original. With Prevent Larger Output enabled and unchanged dimensions, SpiffyTool retains the smaller original.",
  ],
  [
    "Can I compress multiple images at once?",
    "Yes. Add up to 20 supported images, apply shared settings, and process them sequentially. Completed results can be downloaded separately or together in a ZIP archive.",
  ],
  [
    "What are the maximum image size and batch limits?",
    "Each file can be at most 20 MiB, and a batch can contain up to 20 images. Decoded images are also limited to 50 megapixels and 16,384 pixels on either side.",
  ],
  [
    "Can I resize an image while compressing it?",
    "Yes. Advanced Settings provides maximum width and height controls, aspect-ratio preservation and prevent-upscaling. Resizing changes pixels and is separate from quality compression.",
  ],
  [
    "Does image compression remove EXIF and GPS metadata?",
    "Browser re-encoding generally does not retain original EXIF, GPS or embedded color-profile metadata. If SpiffyTool retains an already optimized original unchanged, its original metadata may remain.",
  ],
  [
    "Does the compressor preserve transparent backgrounds?",
    "PNG and supported WebP output keep canvas transparency. JPG cannot store transparency, so transparent areas are filled with the selected JPEG background color.",
  ],
  [
    "Can I compress animated GIF or WebP images?",
    "No. GIF is unsupported, and animated PNG or WebP files are rejected rather than silently flattened to one frame.",
  ],
  [
    "Are my images uploaded to a server?",
    "No image-processing request is sent to a SpiffyTool server or external compression API. Files and generated previews remain in the current browser page, while shared preferences such as theme or recent-tool IDs may use local storage.",
  ],
  [
    "How do I download compressed images as a ZIP file?",
    "Compress at least two images, then select Download All as ZIP. SpiffyTool creates a local ZIP with collision-safe flat filenames; individual downloads remain available as well.",
  ],
] as const;

export function ImageCompressorPage() {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <ToolPageLayout
      tool={tool}
      icon="image"
      heading="Free Online Image Compressor"
      description="Compress static JPG, PNG and WebP images for free with adjustable quality, best-effort target file sizes and batches of up to 20 files. Processing runs locally in your browser, where you can resize, compare and download results without sending image content to a compression API."
    >
      <ImageCompressorWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Compress Images Online</h2>
          </div>
          <div className="steps image-how-to-steps">
            {(
              [
                [
                  "upload",
                  "Upload Your Images",
                  "Choose or drag up to 20 JPG, PNG or WebP files.",
                ],
                [
                  "sliders",
                  "Choose a Compression Mode",
                  "Use Quality for direct encoder control or Target Size for a best-effort byte limit.",
                ],
                [
                  "sliders",
                  "Adjust Quality or Target",
                  "Set the quality percentage, or enter a target using binary KB or MB units.",
                ],
                [
                  "maximize",
                  "Choose Optional Changes",
                  "Open Advanced Settings to resize, preserve aspect ratio or choose another output format.",
                ],
                [
                  "zap",
                  "Start Compression",
                  "Select Compress Image or Compress Images. Batch files are processed sequentially.",
                ],
                [
                  "eye",
                  "Compare the Result",
                  "Review the before-and-after preview, output dimensions and measured file-size statistics.",
                ],
                [
                  "download",
                  "Download Your Files",
                  "Download an individual result or create a ZIP after two or more images finish.",
                ],
              ] as Array<[IconName, string, string]>
            ).map(([icon, title, text], index) => (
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
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Image Compressor Features</h2>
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
          <div className="sh c">
            <h2>Compress JPG, PNG and WebP Images</h2>
          </div>
          <div className="image-format-info">
            <article>
              <b>JPG / JPEG</b>
              <p>
                Best for photographs. Uses adjustable lossy quality and a solid
                background.
              </p>
            </article>
            <article>
              <b>PNG</b>
              <p>
                Lossless pixel re-encoding with transparency. Quality settings
                do not apply.
              </p>
            </article>
            <article>
              <b>WebP</b>
              <p>
                Modern compression with adjustable quality and transparency
                support.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Reduce Image Size in KB or MB</h2>
            <p>
              Target Size mode is useful when a form, email service or content
              system has a file-size limit. SpiffyTool interprets one KB as 1,024
              bytes and one MB as 1,048,576 bytes. For JPG and WebP output, it
              measures a bounded set of browser-encoded candidates and returns
              the highest attempted quality that meets the target. If none fit,
              it returns the smallest measured candidate and labels the target
              as not reached.
            </p>
            <p>
              A request such as 50 KB is therefore a goal, not an exact-size
              guarantee. Detailed photographs, text-heavy screenshots and large
              dimensions can remain above the limit even at 10% quality. Reduce
              the width and height deliberately when a smaller pixel count is
              acceptable. SpiffyTool never changes dimensions automatically to
              force a target.
            </p>
            <p>
              PNG uses the browser&apos;s lossless Canvas encoder and does not
              participate in the lossy quality search. An optimized source PNG
              may already be smaller than the browser&apos;s new encoding.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Bulk Image Compression</h2>
            <p>
              You can compress multiple images at once by adding as many as 20
              static JPG, PNG or WebP files. Shared quality, format and resize
              settings keep a batch consistent, while every card retains its own
              progress, result and retry state. Processing is sequential so the
              page does not intentionally decode a full batch into pixel memory
              at the same time.
            </p>
            <p>
              After processing, select any image to inspect its actual result or
              download it separately. Download All as ZIP is available when two
              or more current results exist. ZIP entries are flat, sanitized and
              collision-safe, including when different source names become the
              same safe filename.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Image Compression Before and After</h2>
            <p>
              The comparison workspace shows the actual encoded Blob rather than
              a predicted result. Use Side-by-Side for a broad view or the
              Before / After Slider to inspect edges, gradients, text and fine
              detail. File statistics report original bytes, final bytes, output
              dimensions and the weighted reduction across a completed batch.
            </p>
            <h3>Illustrative Chromium measurements</h3>
            <p>
              These controlled examples were generated in Chromium 159. They are
              useful reference points, not promises for other images or browser
              codecs.
            </p>
            <ul>
              <li>
                A 118,743-byte 1920×1080 synthetic JPEG became 51,567 bytes at
                the default 75% quality without resizing.
              </li>
              <li>
                Resizing that source within 800×600 produced an 800×450 JPEG of
                15,222 bytes.
              </li>
              <li>
                A second reproducible 119,352-byte JPEG could not meet a 10 KB
                target; the smallest attempted output was 19,396 bytes.
              </li>
              <li>
                The same target fixture met 20 KB at 19,971 bytes and 30 KB at
                30,606 bytes.
              </li>
              <li>
                A 50 KB request produced 50,362 bytes, below the 51,200-byte
                binary target.
              </li>
              <li>
                An 800×600 partially transparent flat-color Canvas encoded to an
                11,855-byte PNG with an `image/png` Blob.
              </li>
              <li>
                The same 800×600 Canvas encoded to a 1,548-byte WebP with an
                `image/webp` Blob in the tested browser.
              </li>
              <li>
                Three resized JPEG results produced a ZIP containing three
                distinct, decodable 15,222-byte entries.
              </li>
            </ul>
            <p>
              Other practical outcomes follow the image itself: transparent PNG
              output keeps decoded alpha when supported, WebP output depends on
              the browser codec, an already optimized file may be retained
              unchanged, and an unreachable target remains downloadable with its
              actual size and a clear warning.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Image Compression and Quality</h2>
            <h3>Quality compression and target size</h3>
            <p>
              Quality mode sends the chosen quality to the browser JPG or WebP
              encoder. Target mode searches a safe quality range and returns the
              best result it can find; it cannot guarantee an exact byte count. For a file upload limit, see how to{" "}
              <Link href="/blog/how-to-reduce-image-size-in-kb">
                choose compression settings for a target size in KB
              </Link>.
            </p>
            <h3>PNG behavior</h3>
            <p>
              Canvas exposes no PNG quality control or palette optimizer.
              SpiffyTool re-encodes decoded pixels and retains the original when a
              same-size PNG would become larger. Unchanged decoded pixels do not
              mean the original file structure, metadata or color profile is
              preserved; resizing also changes the pixels.
            </p>
            <h3>Orientation, metadata and animation</h3>
            <p>
              Browser decoders normally apply supported EXIF orientation before
              pixels reach the canvas, but behavior remains browser-dependent.
              Re-encoding generally does not retain EXIF, GPS or embedded color
              profiles. An unchanged retained original may keep its metadata.
              Animated PNG and WebP are rejected rather than flattened.
            </p>
            <h3>Memory and privacy</h3>
            <p>
              Files are processed sequentially with decoded dimension limits.
              Object URLs and decoded image resources are released when no
              longer needed. SpiffyTool does not send, fetch or persist image
              data.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Browser codecs differ. WebP encoding depends on browser support,
                and output size can vary between browsers even with identical
                settings.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="related-heading">
            <div className="sh">
              <h2>Related Image Tools</h2>
            </div>
            <Link className="btn" href="/tools/category/image">
              View Image Tools
            </Link>
          </div>
          <div className="fcg">
            {[
              "Image Resizer",
              "Image Cropper",
              "WebP Converter",
              "PNG to JPG",
              "JPG to PNG",
            ].map((name) => (
              <article className="tc" key={name}>
                <div className="top">
                  <span className="cico">
                    <Icon name="image" />
                  </span>
                  <span className="soon">Coming Soon</span>
                </div>
                <h3>{name}</h3>
                <p>This image tool is planned for a future release.</p>
                <span className="cat">Image Tools</span>
                <span className="use unavailable">Coming Soon</span>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <JsonLd data={buildFaqPageSchema(faqs)} />
            <h2>Image Compressor FAQs</h2>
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
            <span className="mono-d category-mono-left">JPG</span>
            <span className="mono-d category-mono-right">WebP</span>
            <h2>Explore More Image Tools</h2>
            <p>
              Optimize, resize and convert images with private browser-based
              tools.
            </p>
            <Link className="btn w" href="/tools/category/image">
              Explore Image Tools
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
