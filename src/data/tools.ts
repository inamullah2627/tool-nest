import type { Category, CategoryId, Tool } from "@/types/tool";
export const categories: Category[] = [
  {
    id: "developer",
    name: "Developer Tools",
    shortName: "Developer",
    description: "Format, encode and optimize your code.",
    color: "#4F46E5",
    iconKey: "Braces",
    active: true,
  },
  {
    id: "text",
    name: "Text Tools",
    shortName: "Text",
    description: "Edit, transform and analyze your text.",
    color: "#9333EA",
    iconKey: "Type",
    active: true,
  },
  {
    id: "seo",
    name: "SEO Tools",
    shortName: "SEO",
    description: "Optimize your website for better visibility.",
    color: "#059669",
    iconKey: "Search",
    active: true,
  },
  {
    id: "image",
    name: "Image Tools",
    shortName: "Image",
    description: "Convert, resize and optimize images.",
    color: "#EA580C",
    iconKey: "Image",
    active: true,
  },
  {
    id: "pdf",
    name: "PDF Tools",
    shortName: "PDF",
    description: "Manage and transform PDF documents.",
    color: "#DC2626",
    iconKey: "FileText",
    active: true,
  },
  {
    id: "calculators",
    name: "Calculators",
    shortName: "Calculator",
    description: "Simplify everyday calculations.",
    color: "#0284C7",
    iconKey: "Calculator",
    active: true,
  },
];
const entries: Array<
  [string, string, CategoryId, string, string[], boolean, string]
> = [
  [
    "json-formatter",
    "JSON Formatter",
    "developer",
    "Format, beautify and validate JSON data.",
    [
      "json formatter",
      "json beautifier",
      "json validator",
      "json pretty print",
      "json minifier",
      "json tree viewer",
    ],
    true,
    "Formatter",
  ],
  [
    "html-formatter",
    "HTML Formatter",
    "developer",
    "Format, beautify and minify HTML code in your browser.",
    [
      "html formatter",
      "html beautifier",
      "html formatter online",
      "html pretty print",
      "html minifier",
      "minify html",
    ],
    true,
    "Formatter",
  ],
  [
    "css-minifier",
    "CSS Minifier",
    "developer",
    "Remove unnecessary characters from CSS.",
    ["css", "minify", "compress"],
    true,
    "Minifier",
  ],
  [
    "base64-encoder-decoder",
    "Base64 Encoder / Decoder",
    "developer",
    "Encode and decode Base64 strings.",
    ["base64", "encode", "decode"],
    false,
    "Encoder & Decoder",
  ],
  [
    "url-encoder-decoder",
    "URL Encoder / Decoder",
    "developer",
    "Encode and decode URL-safe text.",
    ["url", "encode", "decode"],
    false,
    "Encoder & Decoder",
  ],
  [
    "word-counter",
    "Word Counter",
    "text",
    "Count words, characters and sentences.",
    ["words", "characters", "sentences"],
    true,
    "Text Analysis",
  ],
  [
    "case-converter",
    "Case Converter",
    "text",
    "Convert text between different letter cases.",
    ["uppercase", "lowercase", "title case"],
    true,
    "Text Formatting",
  ],
  [
    "remove-duplicate-lines",
    "Remove Duplicate Lines",
    "text",
    "Remove repeated lines from text.",
    ["duplicate", "lines", "clean"],
    true,
    "Text Cleaning",
  ],
  [
    "text-cleaner",
    "Text Cleaner",
    "text",
    "Remove unnecessary spaces and formatting.",
    ["whitespace", "formatting", "clean"],
    false,
    "Text Cleaning",
  ],
  [
    "lorem-ipsum-generator",
    "Lorem Ipsum Generator",
    "text",
    "Generate placeholder text for design projects.",
    ["placeholder", "dummy", "design"],
    false,
    "Text Generators",
  ],
  [
    "meta-tag-generator",
    "Meta Tag Generator",
    "seo",
    "Create essential SEO meta tags.",
    ["meta", "title", "description"],
    true,
    "Metadata",
  ],
  [
    "keyword-density-checker",
    "Keyword Density Checker",
    "seo",
    "Analyze keyword frequency in text.",
    ["keyword", "density", "analysis"],
    false,
    "Content Analysis",
  ],
  [
    "url-slug-generator",
    "URL Slug Generator",
    "seo",
    "Generate clean and SEO-friendly URL slugs.",
    ["slug", "url", "seo"],
    false,
    "URL Optimization",
  ],
  [
    "robots-txt-generator",
    "Robots.txt Generator",
    "seo",
    "Generate website crawler instructions.",
    [
      "robots",
      "robots.txt",
      "crawler",
      "indexing",
      "sitemap",
      "wordpress",
      "blogger",
      "disallow",
    ],
    false,
    "Technical SEO",
  ],
  [
    "open-graph-generator",
    "Open Graph Generator",
    "seo",
    "Create social sharing metadata.",
    ["open graph", "social", "metadata"],
    false,
    "Metadata",
  ],
];
const icons: Record<string, string> = {
  "json-formatter": "Braces",
  "html-formatter": "CodeXml",
  "css-minifier": "Minimize2",
  "base64-encoder-decoder": "Binary",
  "url-encoder-decoder": "Link",
  "word-counter": "Hash",
  "case-converter": "CaseSensitive",
  "remove-duplicate-lines": "CopyMinus",
  "text-cleaner": "Sparkles",
  "lorem-ipsum-generator": "AlignLeft",
  "meta-tag-generator": "Tags",
  "keyword-density-checker": "ChartNoAxesColumnIncreasing",
  "url-slug-generator": "Route",
  "robots-txt-generator": "Bot",
  "open-graph-generator": "Share2",
};
export const tools: Tool[] = [
  ...entries.map<Tool>(
    ([slug, name, category, shortDescription, keywords, featured, group]) => ({
      id: slug,
      slug,
      name,
      shortDescription,
      category,
      iconKey: icons[slug],
      keywords,
      group,
      availability: "catalog",
      implementationStatus:
        slug === "json-formatter" ||
        slug === "html-formatter" ||
        slug === "css-minifier" ||
        slug === "word-counter" ||
        slug === "case-converter" ||
        slug === "remove-duplicate-lines" ||
        slug === "meta-tag-generator" ||
        slug === "url-slug-generator" ||
        slug === "robots-txt-generator" ||
        slug === "open-graph-generator" ||
        slug === "text-cleaner" ||
        slug === "date-difference-calculator"
          ? "operational"
          : "planned",
      featured,
      seo:
        slug === "json-formatter"
          ? {
              title: "JSON Formatter & Validator – Beautify JSON Online",
              description:
                "Format, beautify, validate and minify JSON online for free. Explore JSON in tree view, sort keys and process files privately in your browser.",
            }
          : slug === "html-formatter"
            ? {
                title: "HTML Formatter & Beautifier – Format HTML Online",
                description:
                  "Format, beautify and minify HTML online for free. Customize indentation, format embedded CSS and JavaScript, and process code privately in your browser.",
              }
            : slug === "css-minifier"
              ? {
                  title: "CSS Minifier & Compressor – Minify CSS Online",
                  description:
                    "Minify, compress and beautify CSS online for free. Preserve license comments, compare file sizes and process CSS privately in your browser.",
                }
              : slug === "word-counter"
                ? {
                    title:
                      "Free Online Word Counter – Count Words & Characters",
                    description:
                      "Count words, characters, sentences and paragraphs online for free. Check reading time, speaking time and keyword frequency privately in your browser.",
                  }
                : slug === "case-converter"
                  ? {
                      title:
                        "Free Online Case Converter – Uppercase & Lowercase",
                      description:
                        "Convert text to uppercase, lowercase, title case, sentence case and more. Use 12 free case conversion modes privately in your browser.",
                    }
                  : slug === "remove-duplicate-lines"
                    ? {
                        title: "Remove Duplicate Lines Online",
                        description:
                          "Remove duplicate lines from text online for free. Keep first or last occurrences, ignore case, sort lines and extract unique or repeated entries privately.",
                      }
                    : slug === "text-cleaner"
                      ? {
                          title:
                            "Free Online Text Cleaner – Clean & Format Text",
                          description:
                            "Clean text online for free with 18 options. Remove extra spaces, line breaks, HTML tags and unwanted characters privately in your browser.",
                        }
                      : slug === "meta-tag-generator"
                        ? {
                            title:
                              "Free Meta Tag Generator – SEO Tags & Search Preview",
                            description:
                              "Generate SEO meta tags online for free. Create title, description, robots and canonical tags, preview desktop and mobile search results, and copy HTML code.",
                          }
                        : slug === "url-slug-generator"
                          ? {
                              title:
                                "Free URL Slug Generator – Create SEO-Friendly Slugs",
                              description:
                                "Convert text to SEO-friendly URL slugs online for free. Generate bulk slugs, customize separators, remove stop words and preview full URLs.",
                            }
                          : slug === "open-graph-generator"
                            ? {
                                title:
                                  "Free Open Graph Tag Generator & Twitter Cards",
                                description:
                                  "Generate Open Graph and Twitter card meta tags for free. Preview Facebook, LinkedIn, X and WhatsApp cards, then copy or download HTML code.",
                              }
                            : slug === "robots-txt-generator"
                              ? {
                                  title:
                                    "Free Robots.txt Generator – Create Robots.txt Online",
                                  description:
                                    "Create a robots.txt file online for free. Customize crawler rules, add sitemap URLs, and copy or download your robots.txt file in seconds.",
                                }
                              : { title: name, description: shortDescription },
    }),
  ),
  {
    id: "matrix-density-calculator",
    slug: "matrix-density-calculator",
    name: "Matrix Density Calculator",
    shortDescription:
      "Calculate matrix density, sparsity and zero and nonzero counts.",
    category: "calculators",
    iconKey: "grid",
    keywords: [
      "matrix density",
      "matrix sparsity",
      "zero elements",
      "nonzero elements",
      "matrix calculator",
    ],
    group: "General Calculators",
    availability: "catalog",
    implementationStatus: "operational",
    featured: true,
    seo: {
      title: "Matrix Density Calculator – Calculate Matrix Sparsity",
      description:
        "Use this free matrix density calculator to count zero and nonzero elements and see density and sparsity as ratios and percentages.",
    },
  },
  {
    id: "date-difference-calculator",
    slug: "date-difference-calculator",
    name: "Date Difference Calculator",
    shortDescription:
      "Calculate date differences, date arithmetic and business days.",
    category: "calculators",
    iconKey: "Clock3",
    keywords: [
      "date difference",
      "date calculator",
      "days between dates",
      "date duration calculator",
      "weeks between dates",
      "months between dates",
      "years between dates",
      "business days",
      "add dates",
      "subtract dates",
    ],
    group: "Date & Time",
    availability: "catalog",
    implementationStatus: "operational",
    featured: true,
    seo: {
      title: "Date Difference Calculator – Days Between Dates",
      description:
        "Calculate days, weeks, months and years between dates for free. Count business days, exclude holidays, and add or subtract dates online.",
    },
  },
  {
    id: "image-cropper",
    slug: "image-cropper",
    name: "Image Cropper",
    shortDescription: "Crop images by pixel, aspect ratio or shape in your browser.",
    category: "image",
    iconKey: "Crop",
    keywords: ["image cropper", "crop image", "photo cropper", "crop photo", "crop picture", "square image cropper", "circle crop"],
    group: "Resizing & Cropping",
    availability: "catalog",
    implementationStatus: "operational",
    featured: false,
    seo: {
      title: "Image Cropper – Crop Images Online Free | SpiffyTool",
      description: "Crop JPG, PNG, and WebP images online for free. Select an area, use aspect-ratio presets, crop to specific dimensions, preview the result, and download your image.",
    },
  },
  {
    id: "image-resizer",
    slug: "image-resizer",
    name: "Image Resizer",
    shortDescription: "Resize JPG, PNG and WebP images by pixels or percentage.",
    category: "image",
    iconKey: "Maximize2",
    group: "Resizing & Cropping",
    keywords: ["image resizer", "resize image", "photo resizer", "resize photo", "image dimension changer", "image pixel resizer", "resize multiple images", "resize image by percentage", "1920x1080", "1080x1080"],
    availability: "catalog",
    implementationStatus: "operational",
    featured: false,
    seo: {
      title: "Image Resizer – Resize Images Online Free | SpiffyTool",
      description: "Resize JPG, PNG, and WebP images online for free. Change image dimensions by pixels or percentage, keep the aspect ratio, preview results, and download resized images.",
    },
  },
  {
    id: "image-compressor",
    slug: "image-compressor",
    name: "Image Compressor",
    shortDescription:
      "Compress, resize and convert JPG, PNG and WebP images locally.",
    category: "image",
    iconKey: "Minimize2",
    keywords: [
      "image compressor",
      "compress image",
      "online image compressor",
      "free image compressor",
      "compress image online free",
      "reduce image size",
      "reduce image size in kb",
      "compress multiple images at once",
      "image size reducer",
      "bulk image compressor",
      "jpg compressor",
      "compress jpg",
      "compress jpeg",
      "png compressor",
      "compress png",
      "webp compressor",
      "compress webp",
    ],
    group: "Compression",
    availability: "catalog",
    implementationStatus: "operational",
    featured: true,
    seo: {
      title: "Free Image Compressor – Compress JPG, PNG & WebP | SpiffyTool",
      description:
        "Compress JPG, PNG and WebP images online for free. Adjust quality, target file size, resize images and download up to 20 images privately in your browser.",
    },
  },
  {
    id: "pdf-to-jpg",
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    shortDescription: "Convert PDF pages into JPG images.",
    category: "pdf",
    iconKey: "Image",
    keywords: ["pdf to jpg", "pdf to jpeg", "pdf to image", "convert pdf to jpg", "pdf to jpg converter", "save pdf pages as images", "pdf to jpg online free"],
    group: "Conversion",
    availability: "catalog",
    implementationStatus: "operational",
    featured: false,
    seo: {
      title: "PDF to JPG – Convert PDF to JPG Online Free | SpiffyTool",
      description: "Convert PDF to JPG online for free. Preview and select pages, adjust resolution and JPEG quality, then download individual images or a ZIP in your browser.",
    },
  },
  {
    id: "jpg-to-pdf",
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    shortDescription: "Combine JPG and JPEG images into one PDF, reorder pages and adjust print settings.",
    category: "pdf",
    iconKey: "FileText",
    keywords: ["jpg to pdf", "jpg to pdf converter", "convert jpg to pdf", "convert jpg to pdf free", "jpg to pdf free", "jpg to pdf online", "image to pdf", "image to pdf converter", "jpg to pdf merge", "combine images into pdf", "how to convert jpg to pdf", "jpeg to pdf"],
    group: "Conversion",
    availability: "catalog",
    implementationStatus: "operational",
    featured: false,
    seo: {
      title: "JPG to PDF – Convert JPG to PDF Online Free | SpiffyTool",
      description: "Convert JPG and JPEG images to a PDF online for free. Combine multiple images, reorder pages, adjust PDF settings, and download your file in the browser.",
    },
  },
  {
    id: "pdf-merger",
    slug: "pdf-merger",
    name: "PDF Merger",
    shortDescription:
      "Combine PDFs, order documents, and select or rotate their pages in your browser.",
    category: "pdf",
    iconKey: "Layers",
    keywords: [
      "pdf merger",
      "merge pdf",
      "combine pdf",
      "pdf combiner",
      "merge multiple pdf files",
      "free pdf merger",
      "online pdf merger",
      "merge pdf without uploading",
      "merge selected pdf pages",
      "merge pdf page range",
    ],
    group: "PDF Management",
    availability: "catalog",
    implementationStatus: "operational",
    featured: true,
    seo: {
      title: "Free PDF Merger – Combine PDF Files Online",
      description:
        "Merge PDF files online for free. Reorder documents, select specific pages, rotate pages and combine PDFs privately in your browser without uploading files.",
    },
  },
];
export const categoryMap = Object.fromEntries(
  categories.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

type PlannedTool = Pick<
  Tool,
  "id" | "slug" | "name" | "shortDescription" | "category" | "iconKey" | "group"
>;

export const plannedCategoryTools: PlannedTool[] = [
  [
    "webp-converter",
    "WebP Converter",
    "image",
    "Convert supported images to WebP.",
    "Image",
    "Conversion",
  ],
  [
    "png-to-jpg",
    "PNG to JPG Converter",
    "image",
    "Convert PNG images to JPG.",
    "Repeat2",
    "Conversion",
  ],
  [
    "jpg-to-png",
    "JPG to PNG Converter",
    "image",
    "Convert JPG images to PNG.",
    "Repeat2",
    "Conversion",
  ],
  [
    "pdf-splitter",
    "PDF Splitter",
    "pdf",
    "Separate PDF pages.",
    "Scissors",
    "PDF Management",
  ],
  [
    "pdf-compressor",
    "PDF Compressor",
    "pdf",
    "Reduce PDF file size.",
    "Minimize2",
    "Compression",
  ],


  [
    "pdf-page-organizer",
    "PDF Page Organizer",
    "pdf",
    "Rearrange PDF pages.",
    "LayoutGrid",
    "PDF Management",
  ],
  [
    "age-calculator",
    "Age Calculator",
    "calculators",
    "Calculate age from a date of birth.",
    "CalendarDays",
    "Date & Time",
  ],
  [
    "bmi-calculator",
    "BMI Calculator",
    "calculators",
    "Calculate body mass index.",
    "Heart",
    "Health Calculators",
  ],
  [
    "percentage-calculator",
    "Percentage Calculator",
    "calculators",
    "Perform percentage calculations.",
    "Percent",
    "General Calculators",
  ],
  [
    "loan-calculator",
    "Loan Calculator",
    "calculators",
    "Estimate loan payments.",
    "Wallet",
    "Financial Calculators",
  ],
  [
    "discount-calculator",
    "Discount Calculator",
    "calculators",
    "Calculate discounts and final prices.",
    "Tags",
    "Financial Calculators",
  ],
].map(([slug, name, category, shortDescription, iconKey, group]) => ({
  id: slug,
  slug,
  name,
  category: category as CategoryId,
  shortDescription,
  iconKey,
  group,
}));

export const liveTools = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);
