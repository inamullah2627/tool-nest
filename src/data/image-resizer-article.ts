import type { Article, ArticleBlock, ArticleInline } from "./articles";

const heading = (text: string, level: 2 | 3 = 2): ArticleBlock => ({
  type: "heading",
  level,
  text,
});
const p = (...content: ArticleInline[]): ArticleBlock => ({
  type: "paragraph",
  content,
});
const title = "How to Resize an Image Online: A Practical Free Guide";

export const imageResizerArticle: Article = {
  id: "article-image-resizer",
  slug: "how-to-resize-an-image-online",
  title,
  seoTitle: title,
  omitTitleSuffix: true,
  excerpt:
    "Learn how to resize an image by pixels or percentage with SpiffyTool’s free image resizer. Keep proportions, preview changes, and download one photo or a batch.",
  category: "image",
  cover: "workflow",
  featuredImage: "/blog/how-to-resize-an-image-online.webp",
  featuredImageAlt:
    "Two prints of a red canoe on a mountain lake show how to resize an image while keeping the same proportions",
  author: "Inam Ullah",
  publishedAt: "2026-12-26",
  readingMinutes: 4,
  featured: false,
  relatedToolIds: ["image-resizer"],
  status: "published",
  tags: ["Image resizing", "Pixel dimensions", "Aspect ratio"],
  content: [
    p(
      "A listing asks for a photo 1,200 pixels wide. Your camera gave you a 4,032 × 3,024 image. If you’re wondering how to resize an image without making everything look wider or taller, you only need to enter one number. SpiffyTool can work out the height for you.",
    ),
    heading("How to resize an image to a specific width"),
    p(
      "Open SpiffyTool’s ",
      {
        type: "tool-link",
        toolId: "image-resizer",
        text: "free Image Resizer",
      },
      " in your browser. You can resize JPG or JPEG, PNG, and WebP files. Use still images. Processing happens on your device, and each download keeps the original format.",
    ),
    {
      type: "list",
      ordered: true,
      items: [
        [
          "Choose your original photo. Check the dimensions under Before. The first number is the width and the second is the height.",
        ],
        [
          "Select Pixels and leave Lock aspect ratio on. Enter 1200 in Width. For the camera photo above, the target should read 1200 × 900.",
        ],
        [
          "Select Apply resize. Compare Before and After, paying attention to small details like lettering on a product label.",
        ],
        [
          "Select Download beside the result. Keep the original in case you need a larger version later.",
        ],
      ],
    },
    p(
      "If a form specifies a maximum height instead, edit Height last. With the ratio locked, the last side you edit determines the other dimension.",
    ),
    heading("Pixels, percentages, and presets"),
    p(
      "Resizing changes the number of pixels across and down an image. Choose Pixels when a website gives you a width or height. Choose Percentage when you want a smaller copy of a screenshot for an email and the exact dimensions are flexible.",
    ),
    p(
      "At 50%, a 2400 × 1600 photo becomes 1200 × 800. Each side is half as long, so the new image has a quarter of the pixels. You can also enter a value like 62.5%. The tool rounds each side to the nearest whole pixel.",
    ),
    p(
      "For a widescreen slide, the 1920 × 1080 preset fits a 16:9 photo. The 1080 × 1080 preset fits a square. Both presets unlock the aspect ratio and force both dimensions. If you use the square preset on a wide photo, a round clock will look like an oval.",
    ),
    heading("How to batch resize images with different shapes"),
    p(
      "Suppose you have landscape and portrait photos for the same gallery. To resize multiple images at once, select them together, choose Pixels, lock the ratio, and set the width to 1200. Here’s what happens to two photos taken with the same camera.",
    ),
    {
      type: "table",
      headers: ["Photo", "Original", "Result"],
      rows: [
        ["Landscape", "2400 × 1600", "1200 × 800"],
        ["Portrait", "1600 × 2400", "1200 × 1800"],
      ],
    },
    p(
      "If the gallery also limits height to 1200 pixels, the portrait will be too tall. Run the portraits separately with Height set to 1200. That gives you an 800 × 1200 portrait that fits.",
    ),
    p(
      "Select Apply resize once for the batch. Select each photo to check its preview, then download individual results or choose Download all (ZIP) to save them together.",
    ),
    heading("How to resize an image on iPhone or Mac"),
    p(
      "On an iPhone, tap the file picker and choose a photo from your library or Files. If the picker supplies a HEIC file, choose a JPEG copy instead. After resizing, check your browser’s downloads for the saved file.",
    ),
    p(
      "On a Mac, drag photos from Finder into the upload area or use the file picker. To select a few separate photos in one folder, hold Command while clicking them. The same sizing controls work in desktop and mobile browsers.",
    ),
    heading("What to check if the result looks wrong"),
    p(
      "If the photo looks stretched, turn Lock aspect ratio back on and reenter one dimension. If it looks soft, check whether the target is larger than the original. Enlarging can’t restore missing detail, and shrinking can make small text hard to read. Start again from the original for each new size.",
    ),
    p(
      "If a batch stalls, try fewer files at a time. Large photos can exhaust browser memory. If the browser can’t export the original format, try another browser that supports saving that format.",
    ),
    p(
      "If a form still rejects the download, check the units. Resizing changes pixel dimensions. Compression changes how the image data is encoded to reduce file size. A width of 1200 pixels doesn’t guarantee a file under 500 KB. Check the downloaded file’s size before submitting it.",
    ),
    heading("Frequently asked questions"),
    heading(
      "Can I resize an image online for free without uploading it to a server?",
      3,
    ),
    p(
      "Yes. SpiffyTool’s Image Resizer runs in your browser. You can find it again under ",
      { type: "link", text: "Image Tools", href: "/tools/category/image" },
      ".",
    ),
    heading("Will 50% make my file half as many megabytes?", 3),
    p(
      "No fixed file size is guaranteed. The percentage applies to width and height, so 50% halves both dimensions.",
    ),
    heading("Can I give every photo the same width without stretching it?", 3),
    p(
      "Yes. Lock the aspect ratio and enter the width last. Each photo gets a height based on its own proportions.",
    ),
  ],
};
