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
const title = "How to Convert PDF to JPG Online Free: A Simple Guide";

export const pdfToJpgArticle: Article = {
  id: "article-pdf-to-jpg",
  slug: "how-to-convert-pdf-to-jpg-online-free",
  title,
  seoTitle: title,
  omitTitleSuffix: true,
  excerpt:
    "Learn how to convert PDF to JPG online free on a computer or phone. Select pages, choose a resolution for readable text, and save individual JPGs or a ZIP.",
  category: "pdf",
  cover: "workflow",
  featuredImage: "/blog/how-to-convert-pdf-to-jpg-online-free.webp",
  featuredImageAlt:
    "How to convert PDF to JPG by selecting pages 2 and 5 of a PDF and saving each as a separate JPG image",
  author: "Inam Ullah",
  publishedAt: "2026-12-23",
  readingMinutes: 4,
  featured: false,
  relatedToolIds: ["pdf-to-jpg"],
  status: "published",
  tags: ["PDF to JPG", "JPEG", "PDF Tools"],
  content: [
    p(
      "An expense form asks for a receipt as a JPG, but your hotel emailed a five-page PDF. Here’s how to convert PDF to JPG online free and send just the page with the total. You can do it in your browser without taking a screenshot or cropping out the toolbar.",
    ),
    h2("What ends up in the JPG?"),
    p(
      "A PDF to JPG converter draws each selected page as a single picture. A full-page receipt keeps its margins, logo, and line items. If the receipt takes up only a corner of the page, the blank space comes along too.",
    ),
    p(
      "That makes a JPG handy for an image-only form or for placing a page in a slide. You can’t select the invoice number as text in the picture, and links won’t be clickable. Keep the PDF if you’ll need those features later.",
    ),
    h2("How to convert PDF to JPG with SpiffyTool"),
    {
      type: "list",
      ordered: true,
      items: [
        [
          "Open the ",
          {
            type: "tool-link",
            toolId: "pdf-to-jpg",
            text: "SpiffyTool PDF to JPG converter",
          },
          ". Choose Browse PDF or drag one PDF into the drop area.",
        ],
        [
          "Check the page previews. All pages start selected. Leave them checked for the entire document, or choose Deselect all and pick only the pages you need.",
        ],
        [
          "Under JPG settings, start with 150 DPI and 90% JPEG quality for an everyday document.",
        ],
        [
          "Check the selected page count and choose Convert selected pages. Keep the tab open while the images appear.",
        ],
        [
          "Choose Download JPG beside an image or Download all as ZIP to save the results together. Extract the ZIP before attaching a JPG to a form.",
        ],
      ],
    },
    h3("Example: Save pages 2 and 5 only"),
    p(
      "Suppose the itemized bill is on page 2 and the payment confirmation is on page 5. Choose Deselect all, select those two previews, and check that the counter reads 2 of 5 pages selected. For a longer file, use Next and Previous to reach more previews.",
    ),
    p(
      "A file named Hotel.pdf produces Hotel-page-002.jpg and Hotel-page-005.jpg. The numbers follow the original page positions. If the PDF has an unnumbered cover, check the preview against the printed page number before you download.",
    ),
    h2("Choosing a resolution and JPEG quality"),
    p(
      "Resolution controls how many pixels describe the page. At 150 DPI, a US Letter page measuring 8.5 by 11 inches becomes a 1,275 by 1,650 pixel image. A larger sheet at the same setting produces a larger image in pixels.",
    ),
    {
      type: "list",
      ordered: false,
      items: [
        ["72 DPI works for a quick preview of a flyer with large lettering."],
        [
          "150 DPI is a good starting point for receipts and letters. Open the JPG at full size and check the smallest line of text.",
        ],
        [
          "300 DPI can help with fine print on a sharp original. Doubling the resolution from 150 to 300 creates four times as many pixels, so try one page first.",
        ],
      ],
    },
    p(
      "JPEG quality controls compression. If a form rejects the file for being too large, lower the quality a little and check the digits again. If you see fuzzy edges around letters, raise the quality. Neither setting can recover detail missing from a blurry scan. Transparent areas appear white.",
    ),
    h2("Converting a PDF on a Mac, Windows PC, or phone"),
    p(
      "On a Mac, drag the PDF from Finder into the converter. On Windows, drag it from File Explorer. If the PDF is open in a browser tab, save a copy to your computer first so you can find it with Browse PDF.",
    ),
    p(
      "On a phone, save the attachment to your files, tap Browse PDF, and pick the document. For a single receipt, use Download JPG to skip the ZIP step. If the image doesn’t appear in your photo library, check your browser’s downloads and open the file from there.",
    ),
    h2("Privacy and file handling"),
    p(
      "SpiffyTool reads the PDF and creates the JPGs in your browser without uploading the document to a server. Save the results before closing the tab. Downloaded copies remain on your device, including any ZIP you saved.",
    ),
    p(
      "Before sharing, open each image and check the whole page for account numbers, addresses, or other details you meant to leave out. Selecting a page includes everything visible on it.",
    ),
    h2("What to do if conversion fails"),
    p(
      "If the PDF won’t open, check that it opens in a PDF reader. For a password-protected file, use an unlocked copy you’re authorized to access. The converter accepts one PDF at a time, up to 50 MiB and 200 pages.",
    ),
    p(
      "If a large page fails at 300 DPI, try 150 DPI. If the browser runs low on memory or the combined output reaches 150 MiB, save the completed images and convert the remaining pages in smaller groups. If the ZIP fails, download each JPG separately.",
    ),
    p(
      "To find the converter again, look for PDF to JPG in ",
      { type: "link", href: "/tools/category/pdf", text: "PDF Tools" },
      ".",
    ),
    h2("Frequently asked questions"),
    h3("Can I turn a five-page PDF into one JPG of just the receipt?"),
    p(
      "Yes. Choose Deselect all, select the receipt page, convert it, and choose Download JPG.",
    ),
    h3("Does Download all as ZIP combine the pages into one long image?"),
    p("No. The ZIP contains a separate JPG for each converted page."),
    h3("Why is the JPG still blurry at 300 DPI?"),
    p(
      "Zoom in on the original PDF. If the scan is already blurry, you’ll need a clearer source. If the original looks sharp, try a higher JPEG quality setting.",
    ),
  ],
};
