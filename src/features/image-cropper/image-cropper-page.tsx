import { Icon } from "@/components/design/icon";
import { ScrollableTable } from "@/components/tools/scrollable-table";
import { ExactToolCard } from "@/features/home/react-home-page";
import Link from "next/link";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { FaqSection } from "@/components/shared/faq-section";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { tools } from "@/data/tools";
import { Workspace } from "./workspace";
const tool = tools.find((t) => t.slug === "image-cropper")!;
const guide = [
  [
    "What is an image cropper?",
    "An image cropper keeps a selected part of a photo and removes the surrounding edges. Use it to cut out distractions or frame a subject.",
  ],
  [
    "How do I crop an image to a square?",
    "Choose 1:1 and drag a corner to adjust the square. Leave space around your subject if a profile picture will appear in a round frame.",
  ],
  [
    "How do I crop an image to a circle?",
    "Choose Circle and center your subject. The downloaded PNG has transparent corners. JPG cannot store transparency, and some apps display a solid background behind the circle.",
  ],
  [
    "How do I crop an image to specific dimensions?",
    "Choose Free, unlock the aspect ratio and enter width and height in pixels. For a 600 × 400 crop you need at least 600 × 400 source pixels. Move the selection to choose which pixels to keep.",
  ],
  [
    "How do aspect ratios work?",
    "A ratio compares width to height. Both 1600 × 900 and 800 × 450 are 16:9. Choose 9:16 for portrait framing or enter a custom pair. Edges round to whole pixels.",
  ],
  [
    "Which formats can I crop?",
    "Use one static JPG, JPEG, PNG or WebP at a time. Rectangular crops keep the source format. Files stay in your browser.",
  ],
  [
    "Will cropping change image quality?",
    "Cropping discards pixels outside the selection. Re-encoding JPG and WebP can soften details, and metadata may be removed. Keep your original file. Large exports may exceed browser memory.",
  ],
] as const;
const steps = [
  [
    "upload",
    "Upload Your Image",
    "Drop a JPG, PNG or WebP file here or choose one from your device.",
  ],
  [
    "crop",
    "Frame Your Subject",
    "Drag the selection into place. Pull a corner to adjust the edges.",
  ],
  [
    "sliders",
    "Choose a Ratio or Shape",
    "Pick a preset, enter exact dimensions or select Circle for an avatar.",
  ],
  [
    "download",
    "Save Your Crop",
    "Check the preview, select Crop image and download the new file.",
  ],
] as const;
const features = [
  [
    "crop",
    "Interactive Selection",
    "Drag the frame over your subject or move the photo inside a centered frame.",
  ],
  [
    "layers",
    "Aspect Ratio Presets",
    "Switch between square, landscape and portrait frames, or set a custom ratio.",
  ],
  [
    "target",
    "Circle Crops",
    "Create a round profile picture with transparent corners in a PNG file.",
  ],
  [
    "sliders",
    "Pixel Controls",
    "Enter the width and height of the area to keep. Lock the ratio to keep both in proportion.",
  ],
  [
    "eye",
    "Live Preview",
    "Zoom in to check the edges and compare the original with the cropped preview.",
  ],
  [
    "shieldCheck",
    "Private Processing",
    "Crop photos on your device without an account or a server upload.",
  ],
] as const;
const ratios = [
  ["1:1", "Square", "Profile pictures and product grids"],
  ["4:3", "Landscape", "Standard slides and camera photos"],
  ["3:2", "Landscape", "6 × 4 inch photo prints"],
  ["16:9", "Wide landscape", "Video thumbnails and widescreen slides"],
  ["9:16", "Portrait", "Vertical videos and phone wallpapers"],
];
const faq = [
  [
    "Is this image cropper free?",
    "Yes. You can crop and download an image without signing up.",
  ],
  [
    "Can I undo a crop?",
    "Reset crop restores the original framing and orientation while the file is open. Downloading a crop leaves the source file unchanged.",
  ],
  [
    "Why can’t I enter a larger width or height?",
    "The selection must fit inside the photo. For example, a 900-pixel-wide photo cannot supply a 1,200-pixel-wide crop. Unlock the ratio to adjust the two dimensions independently.",
  ],
  [
    "Does zoom change the downloaded dimensions?",
    "Zoom only changes the editor view. The pixel dimensions beside the preview tell you the size of the downloaded image.",
  ],
  [
    "Why does my circular image look square?",
    "The PNG file has a square canvas with transparent corners. Place it on a colored background to see the circular edge.",
  ],
  [
    "Can I crop multiple photos at once?",
    "The editor works with one photo at a time. Save your result, then select Crop another image.",
  ],
] as const;
export function ImageCropperPage() {
  return (
    <ToolPageLayout
      tool={tool}
      icon="crop"
      heading="Free Online Image Cropper"
      description="Use this free image cropper to frame a photo, select exact pixels or make a circular profile picture in your browser."
    >
      <Workspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Crop an Image Online</h2>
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
            <h2>Image Cropper Features</h2>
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
            <h2 id="crop-ratios">Aspect Ratio Quick Guide</h2>
            <p>Choose a frame that fits where your photo will appear.</p>
          </div>
          <ScrollableTable className="atb case-table" labelledBy="crop-ratios">
            <table>
              <thead>
                <tr>
                  <th>Ratio</th>
                  <th>Shape</th>
                  <th>Common uses</th>
                </tr>
              </thead>
              <tbody>
                {ratios.map(([ratio, shape, use]) => (
                  <tr key={ratio}>
                    <td>{ratio}</td>
                    <td>{shape}</td>
                    <td>{use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollableTable>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Image Cropping Guide</h2>
            {guide.map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
            <div className="callout">
              <Icon name="image" size={20} />
              <p>
                Need a smaller file for an upload? Save your crop, then use{" "}
                <Link href="/tools/image-compressor">Image Compressor</Link> to
                reduce the file size.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>More Free Tools</h2>
          </div>
          <div className="tg fcg f3">
            {["image-compressor", "jpg-to-pdf", "pdf-to-jpg"].map((slug) => {
              const item = tools.find(
                (t) =>
                  t.slug === slug && t.implementationStatus === "operational",
              );
              return (
                item && (
                  <ExactToolCard
                    key={slug}
                    tool={item}
                    detailedIcon
                    contextualLinkName
                    showGroup
                  />
                )
              );
            })}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Image Cropper FAQs</h2>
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
