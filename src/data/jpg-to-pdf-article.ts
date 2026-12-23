import type { Article, ArticleBlock, ArticleInline } from "./articles";

const h2 = (text: string): ArticleBlock => ({
  type: "heading",
  level: 2,
  text,
});
const h3 = (text: string): ArticleBlock => ({
  type: "heading",
  level: 3,
  text,
});
const p = (...content: ArticleInline[]): ArticleBlock => ({
  type: "paragraph",
  content,
});
const title = "How to Convert JPG to PDF Free Online: A Simple Guide";

export const jpgToPdfArticle: Article = {
  id: "article-jpg-to-pdf",
  slug: "how-to-convert-jpg-to-pdf-free-online",
  title,
  seoTitle: title,
  omitTitleSuffix: true,
  excerpt:
    "Learn how to convert JPG to PDF free on your phone or computer. Put photos in order, choose a page size, and keep signatures and small print visible.",
  category: "tutorials",
  cover: "workflow",
  featuredImage: "/blog/how-to-convert-jpg-to-pdf-free-online.webp",
  featuredImageAlt:
    "Two numbered photos becoming one document in a guide to how to convert JPG to PDF free online",
  author: "Inam Ullah",
  publishedAt: "2026-12-23",
  readingMinutes: 4,
  featured: false,
  relatedToolIds: ["jpg-to-pdf"],
  status: "published",
  tags: ["JPG to PDF", "JPEG", "PDF Tools"],
  content: [
    p(
      "You’ve photographed both sides of a signed form, but the application only accepts one PDF. You can convert JPG to PDF free in your browser by adding both photos, putting the front first, and downloading a single document.",
    ),
    p(
      "Each JPG becomes a separate page. A photo of one receipt makes a one-page PDF. A week’s worth of receipts can go into one expense report in date order. The text stays part of the image, so check that you can read the dates and totals before you start.",
    ),
    h2("How to convert JPG to PDF free with SpiffyTool"),
    {
      type: "list",
      ordered: true,
      items: [
        [
          "Open the ",
          {
            type: "tool-link",
            toolId: "jpg-to-pdf",
            text: "SpiffyTool JPG to PDF converter",
          },
          " and select a .jpg or .jpeg file. To convert multiple JPG files to PDF, select them together or add more images to the list.",
        ],
        [
          "Check the numbered thumbnails under Images in your PDF. Drag a photo into place or use the up and down arrows. The photo numbered 1 will be the first page.",
        ],
        [
          "Use Rotate until the writing is upright. Choose Remove for any duplicate shots. For a single JPG, just check the direction of the text.",
        ],
        [
          "Choose your page settings. For a typical US paper form, start with Letter, Portrait, and Fit entire image.",
        ],
        [
          "Select Convert to PDF, then Download PDF. Open the saved file and check the page count, the order, and the smallest line of text before submitting it.",
        ],
      ],
    },
    h2("Choose a page size that keeps the whole photo readable"),
    p(
      "Use Letter for US letter paper or A4 if the recipient requests it. Portrait suits tall pages. Landscape gives wide images, like a photographed spreadsheet, more room. Orientation changes the paper for the whole document. Rotate fixes an individual photo that’s sideways.",
    ),
    p(
      "If you have a tall receipt and a wide photo and nobody has specified a paper size, choose Fit to image. Each page follows its photo’s proportions, so the pages can have different sizes.",
    ),
    p(
      "For a fixed paper size, Fit entire image can leave white space along two edges. That’s useful when a signature runs close to the bottom. Fill and crop can cut it off. If the writing looks tiny, crop away the tabletop in your photo editor first, leaving all four corners of the form visible.",
    ),
    h2("On an iPhone, Android phone, or computer"),
    p(
      "On an iPhone or Android phone, tap the image area and choose your photos or browse your files. If the picker only lets you select one photo, return to the image area to add the next one. Use the arrows to sort the pages, then convert and download. Check your browser’s downloads list for the saved PDF.",
    ),
    p(
      "On a computer, drag the JPGs from Finder or File Explorer into the converter. For a long document, compare the printed page numbers with the numbers beside the thumbnails. A camera roll can put the last page first.",
    ),
    h2("What happens to your files?"),
    p(
      "SpiffyTool reads the selected JPGs and builds the PDF in your browser. The converter doesn’t upload the images to a server for processing. Download the result before closing the tab. On a shared computer, remember that closing the tab leaves the downloaded PDF on the device.",
    ),
    h2("Troubleshooting a rejected JPG or an unreadable page"),
    p(
      "File rejected? Check the actual format. An iPhone photo may be HEIC. Export a JPEG copy in a photo editor. Changing the filename to end in .jpg leaves the original data unchanged.",
    ),
    p(
      "Blurry print? Open the original photo and zoom in on a line of text. If it’s sharp there, try High under JPEG quality. If it’s blurry in the original, retake the photo in even light with the camera parallel to the paper.",
    ),
    p(
      "Page missing? Check the image list for an error beside a filename. Add a readable JPEG copy of the missing page, move it into position, and convert again.",
    ),
    p(
      "You can find the converter again under ",
      { type: "link", href: "/tools/category/pdf", text: "PDF Tools" },
      ".",
    ),
    h2("Frequently asked questions"),
    h3("Can I save just one JPG as a PDF?"),
    p(
      "Yes. Add one photo, choose Convert to PDF, and download the one-page file.",
    ),
    h3("Can I put several JPGs in one PDF in a specific order?"),
    p(
      "Yes. Arrange the numbered images before converting. Each one becomes a page in that order.",
    ),
    h3("Why are the edges of my photo missing?"),
    p(
      "Fill and crop trims the photo to match the page. Switch to Fit entire image and convert again.",
    ),
  ],
};
