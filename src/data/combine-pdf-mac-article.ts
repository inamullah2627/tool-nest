import type { Article, ArticleBlock } from "./articles";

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
const p = (text: string): ArticleBlock => ({
  type: "paragraph",
  content: [text],
});

export const combinePdfMacArticle: Article = {
  id: "article-combine-pdf-mac",
  slug: "how-to-combine-pdf-files-on-mac",
  title: "How to Combine PDF Files on Mac Using Preview",
  seoTitle: "How to Combine PDF Files on Mac for Free with Preview",
  omitTitleSuffix: true,
  excerpt:
    "Here’s how to combine PDF files on Mac without Acrobat. In Preview, duplicate the first PDF, drag the second into the thumbnail sidebar, then save the copy.",
  category: "tutorials",
  cover: "workflow",
  featuredImage: "/blog/how-to-combine-pdf-files-on-mac.webp",
  featuredImageAlt:
    "Dragging a PDF into the thumbnail sidebar in Preview to combine PDF files on Mac",
  author: "SpiffyTool Editorial",
  publishedAt: "2026-12-20",
  readingMinutes: 4,
  featured: false,
  relatedToolIds: ["pdf-merger"],
  status: "published",
  tags: ["PDF", "Mac", "Preview"],
  content: [
    h2("How to combine PDF files on Mac and keep the originals"),
    p(
      "Say you have a two-page expense report and a four-page PDF of receipts. You want one six-page file with the report first. Preview comes with macOS, so you can do this for free, even when you’re offline.",
    ),
    {
      type: "list",
      ordered: true,
      items: [
        [
          "In Finder, Control-click the report and choose ",
          { type: "strong", text: "Open With > Preview" },
          ". This also works if double-clicking a PDF usually opens it in your browser.",
        ],
        [
          "Choose ",
          { type: "strong", text: "File > Duplicate" },
          ". Preview saves edits automatically, so make the copy before adding or removing pages. Press Command-S, name it Expenses with receipts.pdf and choose a folder.",
        ],
        [
          "With the copy active, choose ",
          { type: "strong", text: "View > Thumbnails" },
          ". Check that the sidebar shows two miniature pages. If you see a list of chapter titles, you’re looking at the table of contents.",
        ],
        [
          "Drag the receipts PDF from Finder into the sidebar. Release it just below the second thumbnail. To insert the receipts between the report pages instead, drop the file in the gap between them.",
        ],
        [
          "Scroll down the sidebar. You should see all six pages in the same document. To merge multiple PDF files, drag each additional file to the spot where its first page belongs.",
        ],
      ],
    },
    h2("How to merge PDF pages from selected parts of a file"),
    p(
      "Suppose only the first and third receipts belong to this trip. Skip the step where you drag the whole file from Finder. Instead, open the receipts in Preview and choose View > Thumbnails in that window too.",
    ),
    p(
      "Put the two windows side by side. In the receipts sidebar, click page 1, then hold Command and click page 3. For a continuous range, click the first page and Shift-click the last. Drag the selected thumbnails together into the report copy, just below page 2.",
    ),
    p(
      "You should now have four pages. If you need each receipt beside the expense it documents, drag one thumbnail at a time to a different gap in the report.",
    ),
    h2("Reorder, remove and save pages in Preview"),
    p(
      "To move a page, drag its thumbnail up or down in the combined document. To remove a blank scan, click its thumbnail and press Delete. If several thumbnails are highlighted, click just the unwanted one first. Press Command-Z immediately if you remove the wrong page.",
    ),
    p(
      "Press Command-S to save the combined copy. If you need a separate version in another folder, choose File > Export, select PDF as the format and give the export a distinct name.",
    ),
    p(
      "Close the document and reopen the saved file from Finder. Check the page count, then read across each join. In the six-page example, page 2 should end the report and page 3 should show the first receipt. Zoom in on the final receipt to make sure the date and total are legible.",
    ),
    h2("Why didn’t Preview combine the PDFs?"),
    h3("The second PDF opened in a separate window"),
    p(
      "Opening both PDFs lets you read them side by side. To join them, drag the second file from Finder directly into the first document’s thumbnail sidebar. If the second file is already open, you can also click one of its thumbnails, press Command-A to select all its pages and drag the selection across.",
    ),
    h3("Preview won’t let me insert or delete pages"),
    p(
      "Try saving a duplicate in a folder you can write to. If only one PDF resists editing, choose Tools > Show Inspector and check the encryption information. A password that lets you read a PDF may still leave page changes restricted. Ask the document owner for an editable copy.",
    ),
    h3("The page numbers start over halfway through"),
    p(
      "Preview moves pages with their printed headers and footers intact. If both files have a printed “Page 1,” both labels will remain. For continuous numbering, adjust the footers in the source documents before exporting them again.",
    ),
    h2("How to combine PDF files without Acrobat in a browser"),
    {
      type: "paragraph",
      content: [
        "Preview works well when you can recognize a page by sight. If you already know the page numbers and want to enter them for several files at once, open ",
        {
          type: "tool-link",
          toolId: "pdf-merger",
          text: "SpiffyTool PDF Merger",
        },
        ". The files are processed in your browser.",
      ],
    },
    p(
      "Add both PDFs and put the report first. Keep all report pages and enter 1,3 as the custom range for the receipts. Check that the Merge Summary shows four pages, select Merge PDFs, then preview the result and choose Download Merged PDF.",
    ),
    h2("Frequently asked questions"),
    h3("Can I combine two PDF files into one on Mac without opening both?"),
    p(
      "Yes. Open a copy of the first PDF in Preview. Leave the other in Finder and drag its icon into the thumbnail sidebar. This brings in every page of the second file.",
    ),
    h3("Can I fit two PDF pages onto a single sheet?"),
    p(
      "Merging keeps each page separate. To put two pages on one sheet, open the combined PDF, choose File > Print and set Pages per Sheet to 2 under Layout. Check the print preview for readable text before printing or choosing Save as PDF from the PDF menu.",
    ),
  ],
};
