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

export const combinePdfArticle: Article = {
  id: "article-combine-pdf",
  slug: "how-to-combine-pdf-files-into-one-document",
  title: "How to Combine PDF Files into One Document",
  seoTitle: "How to Combine PDF Files into One Document for Free",
  omitTitleSuffix: true,
  excerpt:
    "Here’s how to combine PDF files into one document for free. Add your PDFs to SpiffyTool PDF Merger, arrange them in order, select Merge PDFs, then download the file.",
  category: "tutorials",
  cover: "workflow",
  featuredImage: "/blog/how-to-combine-pdf-files-into-one-document.webp",
  featuredImageAlt:
    "How to combine PDF files into one document with a cover letter followed by two writing samples",
  author: "Inam Ullah",
  publishedAt: "2026-12-23",
  readingMinutes: 4,
  featured: false,
  relatedToolIds: ["pdf-merger"],
  status: "published",
  tags: ["PDF", "Windows", "Mac", "iPhone"],
  content: [
    p(
      "A job application has one upload field. You have a one-page cover letter and a five-page portfolio, but the employer wants only two samples. Merging lets you put the letter and those two pages in a single PDF. Each page keeps its own space, so the reader can scroll through all three in order.",
    ),
    h2("How to combine PDF files into one document online"),
    {
      type: "list",
      ordered: true,
      items: [
        [
          "Open ",
          {
            type: "tool-link",
            toolId: "pdf-merger",
            text: "SpiffyTool PDF Merger",
          },
          " and add both PDFs. If you picked only the letter, choose Add More PDFs to bring in the portfolio.",
        ],
        [
          "Under Selected PDF Files, use Move up or Move down to put the letter first. The order on screen determines which document the reader sees first.",
        ],
        [
          "Leave the letter on All Pages. For the portfolio, choose Custom Page Range and enter ",
          { type: "code", text: "5,2" },
          " to lead with your strongest sample on page 5, followed by page 2.",
        ],
        [
          "Check Merge Summary. Total Selected Pages should be 3. If you see 6, check whether the portfolio is still set to All Pages.",
        ],
        [
          "Select Merge PDFs, then Preview Merged PDF. Check that the letter comes first and both samples are right side up. Choose Download Merged PDF and open the saved copy before submitting it.",
        ],
      ],
    },
    h2("How to select and reorder individual pages"),
    p(
      "Count from the first page of each source PDF, including any unnumbered cover. If the portfolio has a cover and the next page is labeled “1,” enter 2 to select that page. Moving the letter above the portfolio won’t change the numbers you enter.",
    ),
    {
      type: "table",
      headers: ["Portfolio pages you want", "Custom Page Range"],
      rows: [
        ["Pages 2 through 4", "2-4"],
        ["Page 5 first, then pages 2 through 4", "5,2-4"],
        ["Every page except page 3 in a five-page file", "1-2,4-5"],
      ],
    },
    p(
      "Use commas to change the order. A range like 5-2 won’t work because ranges must run forward. Repeated numbers count once, so entering 5,2,5 gives you two pages.",
    ),
    h2("How to combine PDF files without Acrobat"),
    h3("On Windows"),
    p(
      "Open the merger in Edge or Chrome. In File Explorer, hold Ctrl while clicking PDFs in the same folder, then drag them into the merger. For files in different folders, add them in separate batches. Check the order before merging, especially if Windows sorted the files by name.",
    ),
    h3("On Mac"),
    p(
      "For an offline option, open the first PDF in Preview, choose File > Duplicate and show View > Thumbnails. Drag the second PDF from Finder below the last thumbnail and save the copy. To insert a sample between two other pages, follow the ",
      {
        type: "link",
        href: "/blog/how-to-combine-pdf-files-on-mac",
        text: "Mac guide to moving pages in Preview",
      },
      ".",
    ),
    h3("On iPhone"),
    p(
      "If the PDFs arrived by email, open each attachment, tap Share and choose Save to Files. In Safari, open the merger and use the file picker to browse to that folder. Add the PDFs, use the move buttons to arrange them, then merge and download. If the result opens in Safari, tap Share and choose Save to Files to keep a copy.",
    ),
    h3("If you already use Adobe Acrobat"),
    p(
      "In Acrobat, open All tools and choose Combine files if it’s available in your plan. Add your PDFs, drag the thumbnails into order, select Combine and save the result under a new name.",
    ),
    h2("Privacy and file limits"),
    p(
      "SpiffyTool processes the PDFs in your browser. The merger doesn’t send them to a server for processing. For confidential documents, check your organization’s rules before using a browser tool and check whether your download folder syncs to a shared account.",
    ),
    p(
      "The merger accepts 2 to 20 PDFs. Each file can be up to 25 MB and 1,000 pages. The whole batch can be up to 100 MB and 3,000 pages. These checks apply to the original files, before you select pages.",
    ),
    h2("What to check if the merge fails"),
    {
      type: "list",
      items: [
        [
          { type: "strong", text: "A file won’t open. " },
          "The merger doesn’t accept encrypted or password-protected PDFs. Ask the owner for an authorized, unprotected copy. If the original also fails in a PDF reader, download it again.",
        ],
        [
          { type: "strong", text: "The browser stops responding. " },
          "Large scans can use a lot of memory. Close unused tabs or try the same files on a computer with more available memory.",
        ],
        [
          { type: "strong", text: "The application rejects the download. " },
          "Compare the saved file size with the upload limit. Merging doesn’t guarantee a smaller file. If the scans are too large, export smaller copies from the source app and check that fine print is still legible.",
        ],
      ],
    },
    p(
      "If one of your samples is a photo, check the ",
      { type: "link", href: "/tools/category/pdf", text: "PDF Tools" },
      " collection for conversion options before adding it to the merger.",
    ),
    h2("Frequently asked questions"),
    h3("How do you combine PDF files for free?"),
    p(
      "Use SpiffyTool PDF Merger in your browser without an account, or use Preview on a Mac. For complete documents, leave All Pages selected for each file in the merger.",
    ),
    h3("Can I put the last page of a PDF first?"),
    p(
      "Yes. For a five-page file, enter 5,1-4 in Custom Page Range. The other PDFs stay in their current positions.",
    ),
    h3("Can I select just two pages from a PDF over 1,000 pages?"),
    p(
      "The merger checks the original page count first. Export the two pages as a separate PDF in the source app, then add that smaller file to the merger.",
    ),
  ],
};
