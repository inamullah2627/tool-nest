import type { IconName } from "@/components/design/icon";
import type { CategoryId } from "@/types/tool";

type EducationLink = { href: string; label: string };
type EducationParagraph = Array<string | EducationLink>;

export type CategoryConfig = {
  slug: CategoryId;
  label: string;
  heading: string;
  lead: string;
  leadDetail?: string;
  browserLabel?: string;
  seo?: { title: string; description: string; socialTitle?: string };
  button: string;
  comingSoon: boolean;
  groups: string[];
  exploreHeading?: string;
  exploreText: string;
  searchPlaceholder?: string;
  cardDescriptions?: Record<string, string>;
  preview: "code" | "text" | "seo" | "image" | "pdf" | "calculator";
  featuresHeading: string;
  featuresText?: string;
  features: Array<[IconName, string, string]>;
  stepsHeading: string;
  steps: Array<[IconName, string, string]>;
  educationHeading: string;
  educationIntro?: string;
  education: Array<[string, string | EducationParagraph[], EducationLink?]>;
  callout?: string;
  calloutIndex?: number;
  relatedText?: string;
  faqHeading: string;
  faqs: Array<[string, string]>;
  ctaHeading: string;
  ctaText: string;
};

export const categoryConfigs: Record<CategoryId, CategoryConfig> = {
  developer: {
    slug: "developer",
    label: "DEVELOPER TOOLKIT",
    heading: "Free Online Developer Tools",
    lead: "Format and validate JSON, beautify HTML, or minify CSS directly in your browser. These free developer tools work without an account, so you can open the utility you need and get back to your code.",
    seo: {
      title: "Free Online Developer Tools – Code Utilities | SpiffyTool",
      description:
        "Use free online developer tools to format and validate JSON, beautify HTML and minify CSS. Browser-based code utilities with no signup required.",
    },
    button: "Browse Developer Tools",
    comingSoon: false,
    groups: ["Formatter", "Minifier", "Encoder & Decoder"],
    exploreText:
      "Browse the developer toolkit by task or search by tool name. Coming Soon cards show which utilities are still planned.",
    preview: "code",
    featuresHeading: "What You Can Do With These Tools",
    featuresText:
      "Use these online developer tools for quick checks, cleanup before a code review, or preparing a stylesheet for delivery.",
    features: [
      [
        "zap",
        "Inspect a JSON Response",
        "Expand a compact response so you can follow nested objects and arrays, then address any syntax errors the validator reports.",
      ],
      [
        "shieldCheck",
        "Keep Code Processing in Your Browser",
        "The available utilities process the code you enter in your browser. Selecting a local file opens it in the tool without sending its contents to a server.",
      ],
      [
        "code",
        "Make Markup Easier to Review",
        "Apply consistent indentation to an HTML snippet so you can see how elements are nested before sharing it in a review.",
      ],
      [
        "globe",
        "Trim Stylesheet Size",
        "Remove unnecessary CSS characters and compare the input and output sizes before using the result.",
      ],
    ],
    stepsHeading: "How to Use the Developer Tools",
    steps: [
      [
        "cursor",
        "Choose a Tool",
        "Pick JSON Formatter to inspect or validate JSON, HTML Formatter to tidy markup, or CSS Minifier to reduce stylesheet size.",
      ],
      [
        "edit",
        "Add Your Input",
        "Paste your snippet or open a supported local file. Check the file types and settings shown in the tool you chose.",
      ],
      [
        "check",
        "Review and Save Your Result",
        "Run the relevant action and check the output or any reported errors. Copy the result or download it using the options shown in the tool.",
      ],
    ],
    educationHeading: "Choose the Right Tool for Your Code",
    education: [
      [
        "JSON Formatter for API Responses",
        "If an API returns JSON on one line, format it to inspect the structure and validate it before passing it to another tool. For a file you already have open in your editor, see the guide on how to",
        {
          href: "/blog/how-to-format-json-in-vscode",
          label: "format JSON in VS Code",
        },
      ],
      [
        "HTML Formatter for Readable Markup",
        "Use the HTML Formatter when inconsistent indentation makes a template or copied snippet difficult to follow. Review the formatted output in context before replacing the original, especially where whitespace affects how the page displays.",
      ],
      [
        "CSS Minifier for Smaller Stylesheets",
        "Use the CSS Minifier when you need a compact stylesheet for delivery. Keep an editable source copy, review the byte savings, and check the license-comment setting before using the minified file. The tool keeps recognized license comments by default.",
      ],
    ],
    faqHeading: "Developer Tools FAQs",
    faqs: [
      [
        "What developer tools are available on SpiffyTool?",
        "You can format and validate JSON, beautify HTML, and minify CSS. The directory marks planned utilities as Coming Soon.",
      ],
      [
        "Are SpiffyTool developer tools free to use?",
        "Yes. You can use the available utilities for free without signing up.",
      ],
      [
        "Is my code processed in my browser?",
        "Yes. JSON, HTML, and CSS inputs are processed in browser memory. SpiffyTool can separately save your favorite and recent tool IDs on your device.",
      ],
      [
        "What is the difference between code formatting and minification?",
        "Formatting adds consistent spacing and line breaks for readability. Minification removes unnecessary characters to reduce file size.",
      ],
      [
        "Can I use these developer tools without installing software?",
        "Yes. Open a tool in a modern browser and paste a snippet or select a supported local file.",
      ],
    ],
    ctaHeading: "Explore More Free Online Tools",
    ctaText:
      "Browse the full SpiffyTool directory for text, SEO, and other utilities, or suggest a tool for a task you handle often.",
  },
  text: {
    slug: "text",
    label: "TEXT PRODUCTIVITY TOOLKIT",
    heading: "Free Online Text Tools",
    lead: "Check your word count, fix capitalization, remove repeated lines or clean up copied text. Choose the right utility for your task and work directly in your browser.",
    seo: {
      title: "Free Online Text Tools – Count, Format & Clean | SpiffyTool",
      socialTitle: "Free Online Text Tools – Count, Format & Clean",
      description:
        "Count words, convert letter case, remove duplicate lines and clean messy text with free online text tools. No downloads or signup required.",
    },
    button: "Browse Text Tools",
    comingSoon: false,
    groups: [
      "Text Analysis",
      "Text Formatting",
      "Text Cleaning",
      "Text Generators",
    ],
    exploreText:
      "Find the right tool to count, format or clean your text. A placeholder text generator is coming soon.",
    cardDescriptions: {
      "word-counter":
        "Count words, characters, sentences and paragraphs, and estimate reading time.",
      "case-converter":
        "Switch between uppercase, lowercase, title case and other letter case formats.",
      "remove-duplicate-lines":
        "Remove repeated lines from text with options for matching, sorting and output.",
      "text-cleaner":
        "Clean up unwanted spaces, line breaks, HTML tags and other text clutter.",
      "lorem-ipsum-generator":
        "Generate placeholder text for layouts and design projects.",
    },
    preview: "text",
    featuresHeading: "Make Everyday Text Tasks Simpler",
    features: [
      [
        "zap",
        "Check Content Length",
        "Measure your text before submitting an assignment, publishing an article or meeting a word limit.",
      ],
      [
        "edit",
        "Keep Formatting Consistent",
        "Correct inconsistent capitalization in headings, notes and lists without retyping everything.",
      ],
      [
        "check",
        "Organize Text and Lists",
        "Remove repeated entries or clean unwanted characters from copied content.",
      ],
      [
        "globe",
        "Work in Your Browser",
        "Use the available text utilities without installing additional software.",
      ],
    ],
    stepsHeading: "How to Use SpiffyTool Text Tools",
    steps: [
      [
        "cursor",
        "Choose a Tool",
        "Select a utility based on whether you need to measure, format or clean your text.",
      ],
      [
        "edit",
        "Add Your Text",
        "Paste or type your content and select the options you need.",
      ],
      [
        "check",
        "Review Your Result",
        "Check the statistics or transformed text before using the result.",
      ],
    ],
    educationHeading: "Choose the Right Text Tool for Your Task",
    education: [
      [
        "Check Text Length Before Publishing",
        [
          [
            "Word limits are common in assignments, articles and online forms. Use the ",
            { href: "/tools/word-counter", label: "Word Counter" },
            " to check the length of your content, see character and sentence counts, or estimate how long it takes to read. These measurements can help you decide whether your text needs further editing.",
          ],
        ],
      ],
      [
        "Fix Capitalization Without Retyping",
        [
          [
            "Copied headings, product names and notes often contain inconsistent letter cases. The ",
            { href: "/tools/case-converter", label: "Case Converter" },
            " lets you change capitalization across an entire block of text. Choose uppercase, lowercase, title case or another available format to suit your task.",
          ],
        ],
      ],
      [
        "Clean Messy Text or Remove Repeated Lines",
        [
          [
            "Text copied from websites, documents and other sources can contain unwanted spaces, line breaks or HTML tags. Use ",
            { href: "/tools/text-cleaner", label: "Text Cleaner" },
            " when you need to address several cleanup problems together.",
          ],
          [
            "If your main goal is to remove repeated entries from a list, choose ",
            {
              href: "/tools/remove-duplicate-lines",
              label: "Remove Duplicate Lines",
            },
            " instead. It offers more control over how lines are matched, which occurrences are retained and how the results are organized.",
          ],
        ],
      ],
      [
        "Prepare Placeholder Text for Design Projects",
        "Placeholder text helps designers evaluate layouts before final content is ready. A Lorem Ipsum Generator is planned for SpiffyTool and will appear in this category when it becomes available.",
      ],
    ],
    callout:
      "Review the output before using it, especially when your original formatting or line order matters.",
    faqHeading: "Text Tools FAQs",
    faqs: [
      [
        "What are online text tools?",
        "Online text tools are utilities for tasks such as counting words, changing capitalization, removing repeated lines and cleaning copied text. Each tool focuses on a specific task without requiring a full document editor.",
      ],
      [
        "Are SpiffyTool text tools free to use?",
        "Yes. The four currently available text tools are free to use and do not require an account.",
      ],
      [
        "What is the difference between Text Cleaner and Remove Duplicate Lines?",
        "Text Cleaner handles several cleanup tasks, including unwanted spaces and line breaks. Remove Duplicate Lines is designed specifically for repeated lines and provides additional matching, sorting and output options.",
      ],
      [
        "Do SpiffyTool text tools process text in the browser?",
        "Yes. The four available text utilities perform their text processing directly in your browser.",
      ],
      [
        "Is the Lorem Ipsum Generator available?",
        "Not yet. It is a planned addition to the Text Tools category and is currently marked as coming soon.",
      ],
    ],
    ctaHeading: "Find More Tools for Your Next Task",
    ctaText:
      "Explore SpiffyTool's other utilities for working with images, PDFs, code and everyday calculations. If a tool you need is missing, tell us what you would like to see.",
  },
  seo: {
    slug: "seo",
    label: "SEO OPTIMIZATION TOOLKIT",
    heading: "Free Online SEO Tools",
    lead: "Generate search metadata, prepare social sharing tags and create clean URL slugs for your website. Choose the right utility for your publishing task and work directly in your browser.",
    seo: {
      title: "Free Online SEO Tools – Tags & URL Slugs | SpiffyTool",
      description:
        "Generate meta tags, Open Graph tags and clean URL slugs with free online SEO tools. Prepare website metadata without downloads or signup.",
      socialTitle: "Free Online SEO Tools – Tags & URL Slugs",
    },
    button: "Browse SEO Tools",
    comingSoon: false,
    groups: [
      "Metadata",
      "Content Analysis",
      "URL Optimization",
      "Technical SEO",
    ],
    exploreText:
      "Find the right utility to prepare page metadata, social sharing tags or URL slugs. You can also generate robots.txt crawler instructions.",
    cardDescriptions: {
      "meta-tag-generator":
        "Generate HTML title tags, meta descriptions, canonical tags and robots meta directives.",
      "keyword-density-checker": "Analyze keyword frequency in text.",
      "url-slug-generator":
        "Convert text into clean URL slugs with customizable formatting and bulk generation.",
      "robots-txt-generator": "Generate website crawler instructions.",
      "open-graph-generator":
        "Generate Open Graph and Twitter/X card tags with illustrative social previews.",
    },
    preview: "seo",
    featuresHeading: "Simplify Your Website Publishing Tasks",
    features: [
      [
        "tag",
        "Prepare Search Metadata",
        "Create HTML title tags, meta descriptions and canonical tags using the details of your web page.",
      ],
      [
        "share",
        "Configure Social Sharing",
        "Prepare Open Graph and Twitter/X card tags for content shared on supported social platforms.",
      ],
      [
        "route",
        "Create Consistent URL Slugs",
        "Convert page titles and other text into readable URL path segments with customizable formatting.",
      ],
      [
        "globe",
        "Work Directly in Your Browser",
        "Use the available generators without installing software or creating an account.",
      ],
    ],
    stepsHeading: "How to Use SpiffyTool SEO Tools",
    steps: [
      [
        "cursor",
        "Choose a Tool",
        "Select a utility based on whether you need search metadata, social sharing tags or a URL slug.",
      ],
      [
        "edit",
        "Enter Your Page Details",
        "Add your page information or text and configure the available options for your task.",
      ],
      [
        "check",
        "Review and Apply the Output",
        "Check the generated result. Add metadata to your website's HTML head or SEO settings, and use generated slugs in the appropriate URL field.",
      ],
    ],
    educationHeading: "Choose the Right SEO Tool for Your Website",
    education: [
      [
        "Prepare Metadata for Search Engines",
        [
          [
            "Every web page needs a descriptive title that helps visitors understand its purpose. A meta description can also provide a useful summary of the page.",
          ],
          [
            "Use the ",
            { href: "/tools/meta-tag-generator", label: "Meta Tag Generator" },
            " to turn your page details into HTML title tags, meta descriptions, canonical tags and robots meta directives. Its illustrative desktop and mobile previews help you review how your page information might appear in search results.",
          ],
          [
            "Search engines may display different titles or descriptions depending on the query and page content.",
          ],
        ],
      ],
      [
        "Create Metadata for Social Sharing",
        [
          [
            "Search metadata and social sharing metadata serve different purposes. Open Graph tags provide information that social platforms can use when displaying a shared link.",
          ],
          [
            "The ",
            {
              href: "/tools/open-graph-generator",
              label: "Open Graph Generator",
            },
            " helps you prepare social titles, descriptions, image URLs and optional Twitter/X card tags. You can review illustrative previews before adding the generated code to your website.",
          ],
          ["Actual link previews may vary across platforms."],
        ],
      ],
      [
        "Generate Readable URL Slugs",
        [
          [
            "A descriptive URL slug can help visitors understand what a page is about before opening it.",
          ],
          [
            "Use the ",
            { href: "/tools/url-slug-generator", label: "URL Slug Generator" },
            " to convert page titles or other text into URL-ready path segments. Customize separators, remove unwanted characters or generate multiple slugs at once.",
          ],
          [
            "If you change an existing published URL, consider the redirects and internal link updates that may be needed. Generating a new slug does not automatically update your website.",
          ],
        ],
      ],
      [
        "Understand Keyword Frequency and Crawler Instructions",
        [
          [
            "Keyword frequency can help you identify repeated words in your content, but it does not determine content quality or guarantee higher rankings.",
          ],
          [
            "The dedicated Keyword Density Checker is planned for SpiffyTool. In the meantime, the ",
            { href: "/tools/word-counter", label: "Word Counter" },
            " provides basic single-word frequency statistics.",
          ],
          [
            "A robots.txt file provides crawling instructions to compliant search engine crawlers. Use the ",
            {
              href: "/tools/robots-txt-generator",
              label: "Robots.txt Generator",
            },
            " to configure access or read our guide on ",
            {
              href: "/blog/how-to-create-robots-txt-file",
              label: "how to create a robots.txt file",
            },
            ".",
          ],
          [
            "Remember that robots.txt alone does not guarantee that a URL will stay out of search results or protect confidential information.",
          ],
        ],
      ],
    ],
    callout:
      "No tool can guarantee search rankings. Review generated output before applying it, and use these utilities as part of a broader website publishing and SEO workflow.",
    faqHeading: "SEO Tools FAQs",
    faqs: [
      [
        "What are free online SEO tools?",
        "Free online SEO tools are utilities that help with specific search optimization and website publishing tasks. SpiffyTool currently offers tools for generating HTML metadata, social sharing tags, crawler instructions and URL slugs.",
      ],
      [
        "Are SpiffyTool SEO tools free to use?",
        "Yes. The currently available SEO tools are free to use and do not require an account or software installation.",
      ],
      [
        "What is the difference between Meta Tag Generator and Open Graph Generator?",
        "Meta Tag Generator prepares HTML titles, meta descriptions, canonical tags and other page metadata. Open Graph Generator focuses on social sharing metadata and optional Twitter/X card tags.",
      ],
      [
        "Will using these SEO tools improve my Google rankings?",
        "These tools help you prepare metadata and format URLs, but they cannot guarantee rankings. Search performance depends on many factors, including content quality, relevance and technical implementation.",
      ],
      [
        "Do I need to add the generated SEO tags to my website?",
        "Yes. Review the generated metadata and add it to the appropriate HTML head or SEO settings on your website. Generated URL slugs should be applied through your website's URL or slug settings.",
      ],
      [
        "Are Keyword Density Checker and Robots.txt Generator available?",
        "Robots.txt Generator is available now. Keyword Density Checker is coming soon.",
      ],
    ],
    ctaHeading: "Find More Tools for Your Website",
    ctaText:
      "Explore SpiffyTool's other free utilities for formatting code, editing text, preparing images and handling everyday digital tasks. If a tool you need is missing, tell us what you would like to see.",
  },
  image: {
    slug: "image",
    label: "IMAGE OPTIMIZATION TOOLKIT",
    heading: "Free Online Image Tools",
    lead: "Compress image files, adjust pixel dimensions and convert between JPG, PNG and WebP. Get started with Image Compressor, our browser-based tool for all three tasks.",
    seo: {
      title: "Free Online Image Tools – Compress, Resize & Convert | SpiffyTool",
      description:
        "Compress, resize and convert JPG, PNG and WebP images with SpiffyTool's free online image tools. Process files in your browser without registration.",
      socialTitle: "Free Online Image Tools – Compress, Resize & Convert",
    },
    button: "Browse Image Tools",
    comingSoon: false,
    groups: ["Compression"],
    exploreHeading: "Explore Image Tools",
    exploreText:
      "Choose Image Compressor to reduce file size, change image dimensions or export images in another supported format. Additional standalone image utilities are planned.",
    cardDescriptions: {
      "image-compressor":
        "Compress file size, resize pixel dimensions and convert JPG (JPEG), PNG and WebP images. Adjust quality or target KB for JPG/WebP, set width and height, and process up to 20 images in a batch.",
    },
    preview: "image",
    featuresHeading: "Prepare Images for Your Everyday Tasks",
    features: [
      [
        "min",
        "Reduce Image File Size",
        "Adjust JPG or WebP quality and compare the resulting file size before downloading. Use a best-effort size target when working with an upload limit.",
      ],
      [
        "image",
        "Resize and Convert Images",
        "Set pixel dimensions or export images in JPG, PNG or WebP to suit your layout and file format requirements.",
      ],
      [
        "layers",
        "Process Multiple Images",
        "Apply your selected settings to a batch of up to 20 images and download the results individually or as a ZIP file.",
      ],
      [
        "shieldCheck",
        "Work Directly in Your Browser",
        "Process selected image files locally without sending them to a compression API or installing additional software.",
      ],
    ],
    stepsHeading: "How to Use SpiffyTool Image Tools",
    steps: [
      [
        "upload",
        "Choose Your Images",
        "Open Image Compressor and select static JPG, PNG or WebP files from your device.",
      ],
      [
        "sliders",
        "Select Your Processing Settings",
        "Choose an output format, adjust quality for JPG or WebP, set a best-effort file size target or enter new pixel dimensions, depending on your task.",
      ],
      [
        "download",
        "Review and Download",
        "Compare the output preview, file size and dimensions. Download individual results or save a processed batch as a ZIP file.",
      ],
    ],
    educationHeading: "Choose the Right Image Workflow",
    education: [
      [
        "Reduce File Size Without Changing Dimensions",
        [
          [
            "Large image files can be inconvenient when uploading content to a website, sending attachments or submitting online forms.",
          ],
          [
            "If your image already has the right pixel dimensions, start by adjusting the output format or encoding quality. JPG and WebP allow you to balance file size against visible image quality.",
          ],
          [
            "Use ",
            {
              label: "Image Compressor",
              href: "/tools/image-compressor",
            },
            " to compare the original and processed file sizes before deciding which version to download.",
          ],
        ],
      ],
      [
        "Resize Images to Fit Your Layout",
        [
          [
            "Image resizing changes the number of pixels in an image. This is useful when preparing images for website layouts, thumbnails or other spaces with specific width and height requirements.",
          ],
          [
            "Enter the desired pixel dimensions and preserve the aspect ratio to avoid stretching the image. Reducing dimensions can also reduce file size, although the final result depends on the image content, format and encoding settings.",
          ],
        ],
      ],
      [
        "Choose Between JPG, PNG and WebP",
        [
          [
            "Different image formats suit different tasks. JPG is commonly used for photographs, PNG supports transparency and lossless encoding of rendered pixels, and WebP can provide efficient image encoding for compatible applications and browsers.",
          ],
          [
            "When converting a transparent image to JPG, transparent areas are replaced with a background color because JPG does not support transparency. Converting a JPG to PNG does not restore detail lost during earlier compression or automatically remove its background.",
          ],
          [
            "Image Compressor supports conversion between static JPG, PNG and WebP images, subject to browser codec support.",
          ],
        ],
      ],
      [
        "Work With Image Upload Limits",
        [
          [
            "Some websites and online forms require images to stay below a specific file size.",
          ],
          [
            "For JPG and WebP output, Image Compressor lets you enter a best-effort target file size. The tool attempts to meet the limit using available quality settings, but some images may remain above the requested size.",
          ],
          [
            "If the output is still too large, consider reducing its pixel dimensions manually. Read our guide on ",
            {
              label: "how to reduce image size in KB",
              href: "/blog/how-to-reduce-image-size-in-kb",
            },
            " for additional practical advice.",
          ],
        ],
      ],
    ],
    callout:
      "Output file size, visible quality and processing success depend on image content, selected settings, browser codecs and device capacity. Always review the processed image before using it.",
    faqHeading: "Image Tools FAQs",
    faqs: [
      [
        "What are free online image tools?",
        "Free online image tools are browser-accessible utilities for tasks such as reducing file size, resizing images and converting image formats. SpiffyTool currently provides these three workflows through its Image Compressor.",
      ],
      [
        "Which image formats does SpiffyTool support?",
        "Image Compressor accepts static JPG, JPEG, PNG and WebP images and can export them as JPG, PNG or WebP. Available encoding options depend on browser support. GIF and animated image processing are not supported.",
      ],
      [
        "What is the difference between resizing and compressing an image?",
        "Resizing changes an image's pixel dimensions, while compression aims to reduce its file size. You can compress an image without changing its dimensions or combine both methods when preparing a smaller image.",
      ],
      [
        "Can I compress an image to a specific file size in KB?",
        "Yes. Image Compressor offers best-effort file size targets for JPG and WebP output. It attempts to meet the requested limit using quality adjustments, but an exact or smaller result is not guaranteed.",
      ],
      [
        "Does converting PNG to JPG preserve transparency?",
        "No. JPG does not support transparency. Image Compressor replaces transparent areas with a background color when exporting to JPG. Choose PNG or compatible WebP output when transparency is needed.",
      ],
      [
        "Can I process multiple images at once?",
        "Yes. You can process up to 20 static images per batch, with an input limit of 20 MiB per image. Processed files can be downloaded individually or together as a ZIP file. Browser and device limits may also apply.",
      ],
      [
        "Are my images uploaded to a server?",
        "The Image Compressor processes selected image files locally in your browser without sending them to a compression API. Re-encoding generally removes original image metadata, but retaining an unchanged original can preserve it.",
      ],
    ],
    ctaHeading: "Find More Free Online Tools",
    ctaText:
      "Explore SpiffyTool's other utilities for working with text, code, PDFs and everyday calculations. If you need another image utility, tell us what you would like to see.",
  },
  pdf: {
    slug: "pdf",
    label: "BROWSER-BASED PDF UTILITIES",
    heading: "Free Online PDF Tools",
    lead: "Working with several PDF documents shouldn't require complicated software. SpiffyTool offers a free, browser-based PDF Merger that lets you combine files, choose the pages you need, and arrange documents before downloading a single PDF.",
    leadDetail:
      "PDF Merger is currently available, with more PDF utilities planned for future releases.",
    browserLabel: "Browser-Based Processing",
    seo: {
      title: "Free Online PDF Tools – Merge PDFs | SpiffyTool",
      description:
        "Explore free online PDF tools at SpiffyTool. Merge PDF files, select page ranges, reorder documents, and download your combined PDF directly in your browser.",
    },
    button: "Browse PDF Tools",
    comingSoon: false,
    groups: ["PDF Management"],
    preview: "pdf",
    exploreHeading: "Explore PDF Tools",
    exploreText:
      "Find the right utility for your PDF workflow. Start with PDF Merger to combine documents and select the pages you want to keep in your final file.",
    cardDescriptions: {
      "pdf-merger":
        "Join PDF files, reorder documents, select page ranges, and rotate selected pages from each source, then combine them in your browser.",
    },
    featuresHeading: "Why Use SpiffyTool PDF Tools?",
    features: [
      [
        "file",
        "Browser-Based Processing",
        "PDF Merger processes your documents directly in your browser. Your files do not need to be uploaded to a remote server for merging.",
      ],
      [
        "shieldCheck",
        "Free and Easy to Access",
        "Open the merger, select your documents, and download the combined file without creating an account or installing additional software.",
      ],
      [
        "user",
        "More Control Over Your Documents",
        "Choose complete documents or specific pages from each file. Arrange your sources in the right order and preview your documents before exporting.",
      ],
      [
        "globe",
        "Useful for Everyday Tasks",
        "Combine invoices, assignments, application documents, reports, and other files into a single PDF that is easier to organize and share.",
      ],
    ],
    stepsHeading: "Merge PDFs in Three Simple Steps",
    steps: [
      [
        "upload",
        "Select Your PDF Files",
        "Add at least two PDF documents from your device. You can select multiple files at once or add them individually.",
      ],
      [
        "list",
        "Arrange and Review",
        "Reorder your documents, choose individual pages or page ranges, and adjust their orientation where needed. Review your selections before merging.",
      ],
      [
        "download",
        "Merge and Download",
        "Combine the selected pages into one PDF. Preview the merged document, check the page order, and download the finished file.",
      ],
    ],
    educationHeading: "Working With PDF Documents Online",
    education: [
      [
        "Combine Complete Documents or Selected Pages",
        [
          [
            "Sometimes you need to combine several documents without including every page. For example, you might want to attach selected invoices to a report or bring together relevant pages from different study materials.",
          ],
          [
            "SpiffyTool's ",
            { href: "/tools/pdf-merger", label: "PDF Merger" },
            " lets you include complete files, individual pages, odd or even pages, and custom page ranges. You can also change the order of your source documents before creating the final PDF.",
          ],
        ],
      ],
      [
        "Choose the Right PDF Workflow",
        [
          [
            "Merging, splitting, compressing, and organizing PDFs serve different purposes. A merger brings pages from multiple documents into one file, while a splitter separates pages into different outputs.",
          ],
          [
            "A page organizer focuses on arranging pages within a document. PDF compression, on the other hand, aims to reduce file size. Choosing the right utility depends on what you want your final document to look like.",
          ],
          [
            "PDF Merger is currently available on SpiffyTool. Dedicated splitting, compression, conversion, and page organization tools are planned.",
          ],
        ],
      ],
      [
        "Understand PDF and Image Conversion",
        [
          [
            "Converting a PDF to JPG turns document pages into images. Converting JPG images to PDF combines images into a document that is easier to distribute or print.",
          ],
          [
            "These conversion workflows are different from merging existing PDFs. If you need to resize or compress standalone images, explore our ",
            { href: "/tools/category/image", label: "Image Tools" },
            " category.",
          ],
        ],
      ],
      [
        "Check Your Documents Before Sharing",
        "PDF Merger copies selected pages into a new PDF without converting them into images. However, document-level features such as digital signatures, interactive forms, bookmarks, and attachments may not carry over as expected.",
      ],
    ],
    callout:
      "Always review the merged document before sharing or submitting it. Password-protected and encrypted PDF files are not supported by the current merger.",
    calloutIndex: 3,
    relatedText:
      "Find additional utilities for working with images, text, code, SEO, and everyday calculations.",
    faqHeading: "PDF Tools FAQs",
    faqs: [
      [
        "What are online PDF tools?",
        "Online PDF tools help you perform document-related tasks through a web browser. Depending on the utility, these tasks may include merging, splitting, compressing, converting, or organizing PDF files.",
      ],
      [
        "Are SpiffyTool PDF tools free to use?",
        "The currently available PDF Merger is free to use. You do not need to create an account or install additional software to merge and download your documents.",
      ],
      [
        "Are my PDF files uploaded to a server?",
        "The PDF Merger processes document files locally in your browser. The merging workflow does not require sending your PDF documents to a remote processing server.",
      ],
      [
        "Can I merge selected pages from multiple PDFs?",
        "Yes. You can choose individual pages, custom page ranges, or odd and even pages from each source document before combining them into one PDF.",
      ],
      [
        "Can I use the PDF Merger on my phone?",
        "The interface is designed for different screen sizes. Actual processing performance depends on your browser, available memory, and the size of your documents.",
      ],
      [
        "Can I merge password-protected PDF files?",
        "No. The current PDF Merger does not support encrypted or password-protected PDF documents.",
      ],
      [
        "Which PDF tools are currently available?",
        "PDF Merger is currently available. PDF Splitter, PDF Compressor, PDF to JPG, JPG to PDF, and PDF Page Organizer are planned for future releases.",
      ],
      [
        "Are there any PDF file size limits?",
        "You can add up to 20 PDF files, with a maximum of 25 MiB per file and 100 MiB per batch. Each source can contain up to 1,000 pages, with a combined source limit of 3,000 pages.",
      ],
    ],
    ctaHeading: "Make Everyday PDF Tasks Simpler",
    ctaText:
      "Start with PDF Merger to bring your documents together, or explore other SpiffyTool utilities for your everyday work.",
  },
  calculators: {
    slug: "calculators",
    label: "EVERYDAY CALCULATION TOOLKIT",
    heading: "Free Online Calculators",
    lead: "Calculate the time between dates, find future or past dates, and count business days with SpiffyTool's browser-based Date Difference Calculator. More everyday calculators are planned.",
    seo: {
      title: "Free Online Calculators – Date & Business Days | SpiffyTool",
      description:
        "Explore free online calculators at SpiffyTool. Count days between dates, add or subtract calendar periods, and calculate business days in your browser.",
      socialTitle: "Free Online Calculators – Date & Business Days",
    },
    button: "Browse Calculators",
    comingSoon: false,
    groups: [
      "Date & Time",
      "General Calculators",
      "Financial Calculators",
      "Health Calculators",
    ],
    exploreHeading: "Explore Calculator Tools",
    exploreText:
      "Choose Date Difference Calculator to measure calendar intervals, calculate future or past dates, or count working days. Additional calculators will become available as they are released.",
    searchPlaceholder: "Search calculators...",
    cardDescriptions: {
      "date-difference-calculator":
        "Calculate days between dates, measure weeks, months and years, add or subtract calendar periods, and count business days using custom working days and holidays.",
    },
    preview: "calculator",
    featuresHeading: "Simplify Your Everyday Date Calculations",
    features: [
      [
        "clock",
        "Measure Time Between Dates",
        "Find the number of days between two dates and review the corresponding weeks, calendar months and years.",
      ],
      [
        "calendar",
        "Calculate Future and Past Dates",
        "Add or subtract days, weeks, months and years to find dates for schedules, reminders and everyday planning.",
      ],
      [
        "sliders",
        "Count Working Days",
        "Calculate business days using your selected working weekdays and manually entered holidays.",
      ],
      [
        "globe",
        "Calculate Directly in Your Browser",
        "Use the available calculator without installing additional software or creating an account.",
      ],
    ],
    stepsHeading: "How to Use SpiffyTool Calculators",
    steps: [
      [
        "cursor",
        "Choose a Calculation Mode",
        "Open Date Difference Calculator and select Date Difference, Add / Subtract Dates, or Business Days, depending on your task.",
      ],
      [
        "edit",
        "Enter Your Dates and Settings",
        "Provide the required dates, calendar periods or working-day preferences. Check whether your calculation should include both the start and end dates where applicable.",
      ],
      [
        "check",
        "Review Your Results",
        "Check the calculated date or time interval and make sure your selected counting method matches the task you are completing.",
      ],
    ],
    educationHeading: "Choose the Right Calculator for Your Task",
    educationIntro:
      "Online calculators can simplify everyday tasks that would otherwise require manual calculations. SpiffyTool currently focuses on calendar-based calculations through its Date Difference Calculator, with additional calculator tools planned for future releases.",
    education: [
      [
        "Calculate the Number of Days Between Two Dates",
        [
          [
            "Knowing the time between two dates can help when planning projects, tracking events or reviewing a schedule.",
          ],
          [
            "For example, there are 10 elapsed days between January 1 and January 11, 2025. If both dates are included in the count, the result is 11 days.",
          ],
          [
            "Use the ",
            {
              label: "Date Difference Calculator",
              href: "/tools/date-difference-calculator",
            },
            " to compare dates and review the interval in days, weeks, complete calendar months and years. Choose the counting method that matches your needs.",
          ],
        ],
      ],
      [
        "Add or Subtract Calendar Periods",
        [
          [
            "Sometimes you need to find a date rather than measure the difference between two existing dates. You might want to know when a 30-day period ends or what date falls three months before an event.",
          ],
          [
            "Date arithmetic allows you to add or subtract years, months, weeks and days from a starting date.",
          ],
          [
            "Calendar months have different lengths, so adding one month is not always the same as adding 30 days. For example, adding one calendar month to January 31, 2025, produces February 28, 2025, using the calculator's month-end adjustment.",
          ],
        ],
      ],
      [
        "Calculate Business Days and Working Days",
        [
          [
            "Business-day calculations are useful when estimating project timelines, processing periods and work schedules.",
          ],
          [
            "A standard Monday-to-Friday schedule excludes weekends, but not every organization follows the same working week.",
          ],
          [
            "SpiffyTool lets you select working weekdays and manually enter holidays to exclude from your calculation. National and regional holidays are not automatically loaded, so check that your holiday list is complete before relying on the result.",
          ],
        ],
      ],
      [
        "Understand Calendar Calculation Results",
        [
          [
            "Calendar-based calculations and exact elapsed-time calculations are not always interchangeable.",
          ],
          [
            "Leap years, month lengths and inclusive counting can affect the result. A calendar day also does not necessarily represent exactly 24 elapsed hours when daylight saving time changes occur.",
          ],
          [
            "The available calculator works with calendar dates rather than time-of-day or time-zone inputs. Use its results for date-based planning and review the selected settings before applying them to important deadlines.",
          ],
        ],
      ],
    ],
    callout:
      "Inclusive counting, working weekdays and manually entered holidays can change a date calculation. For legal, contractual or official deadlines, confirm the applicable counting rules before relying on a result.",
    calloutIndex: 3,
    faqHeading: "Calculator Tools FAQs",
    faqs: [
      [
        "What are free online calculators?",
        "Free online calculators are browser-accessible utilities that help you perform specific calculations without installing software. SpiffyTool currently offers date differences, date arithmetic and business-day calculations through its Date Difference Calculator.",
      ],
      [
        "Are SpiffyTool calculators free to use?",
        "Yes. The currently available calculator is free to use and does not require registration or a software download.",
      ],
      [
        "Which calculators are currently available on SpiffyTool?",
        "Date Difference Calculator is currently available. It includes three modes for measuring date differences, adding or subtracting calendar periods, and counting business days. Additional calculators are planned.",
      ],
      [
        "How do I calculate the number of days between two dates?",
        "Open Date Difference Calculator, enter your start and end dates, and review the calculated interval. Enable inclusive counting if you need to count both dates.",
      ],
      [
        "What is the difference between calendar days and business days?",
        "Calendar days include every day in the selected period. Business days count only the selected working weekdays, excluding any holidays you have manually entered.",
      ],
      [
        "Can I add months or years to a date?",
        "Yes. The Add / Subtract Dates mode supports years, months, weeks and days. When the target month does not contain the original day number, the calculator adjusts the result to the last valid day of that month.",
      ],
      [
        "Does the Business Days calculator automatically exclude public holidays?",
        "No. You can customize working weekdays and manually enter holidays to exclude. The calculator does not automatically load national or regional holiday calendars.",
      ],
      [
        "Can I calculate exact hours between dates in different time zones?",
        "No. The calculator works with calendar dates and does not accept time-of-day or time-zone inputs. Any hours, minutes or seconds shown as conversions are based on nominal calendar-day lengths rather than exact elapsed timestamps.",
      ],
    ],
    ctaHeading: "Discover More Free Online Tools",
    ctaText:
      "Explore SpiffyTool's utilities for working with text, code, images and PDF files. If there is another calculator you would find useful, tell us what you would like to see.",
  },
};
