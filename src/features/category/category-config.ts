import type { IconName } from "@/components/design/icon";
import type { CategoryId } from "@/types/tool";

type EducationLink = { href: string; label: string };
type EducationParagraph = Array<string | EducationLink>;

export type CategoryConfig = {
  slug: CategoryId;
  label: string;
  heading: string;
  lead: string;
  seo?: { title: string; description: string; socialTitle?: string };
  button: string;
  comingSoon: boolean;
  groups: string[];
  exploreHeading?: string;
  exploreText: string;
  cardDescriptions?: Record<string, string>;
  preview: "code" | "text" | "seo" | "image" | "pdf" | "calculator";
  featuresHeading: string;
  featuresText?: string;
  features: Array<[IconName, string, string]>;
  stepsHeading: string;
  steps: Array<[IconName, string, string]>;
  educationHeading: string;
  education: Array<[string, string | EducationParagraph[], EducationLink?]>;
  callout?: string;
  faqHeading: string;
  faqs: Array<[string, string]>;
  ctaHeading: string;
  ctaText: string;
};

const activeFaq = (name: string): Array<[string, string]> => [
  [
    `What are online ${name.toLowerCase()}?`,
    `They are browser-based utilities for common ${name.toLowerCase()} tasks, available without installing software.`,
  ],
  [
    `Are ToolNest ${name.toLowerCase()} free?`,
    "Yes. The tools are free to use, with no subscription or registration required.",
  ],
  [
    "Is my data stored or shared?",
    "Where a tool supports it, processing is designed to happen in your browser. Avoid entering passwords, private keys or confidential information into any online utility.",
  ],
  [
    `Can I use ${name.toLowerCase()} on mobile devices?`,
    "Yes. The layout is responsive and works on phones and tablets.",
  ],
];

const plannedFaq = (name: string, list: string): Array<[string, string]> => [
  [
    `Are ${name} available now?`,
    `No. ${name[0].toUpperCase()}${name.slice(1)} are planned and not yet available.`,
  ],
  [`Which ${name} are planned?`, list],
  [
    `Will the ${name} be free?`,
    "Our intention is to offer essential utilities without mandatory accounts, but final details have not been confirmed.",
  ],
  [
    `When will the ${name} launch?`,
    "No release date has been set. Details may change as the tools are designed.",
  ],
  [
    "Can I suggest a tool?",
    "Yes. Use the Suggest a Tool link to tell us what you would like to see.",
  ],
];

export const categoryConfigs: Record<CategoryId, CategoryConfig> = {
  developer: {
    slug: "developer",
    label: "DEVELOPER TOOLKIT",
    heading: "Free Online Developer Tools",
    lead: "Format and validate JSON, beautify HTML, or minify CSS directly in your browser. These free developer tools work without an account, so you can open the utility you need and get back to your code.",
    seo: {
      title: "Free Online Developer Tools – Code Utilities — ToolNest",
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
        "What developer tools are available on ToolNest?",
        "You can format and validate JSON, beautify HTML, and minify CSS. The directory marks planned utilities as Coming Soon.",
      ],
      [
        "Are ToolNest developer tools free to use?",
        "Yes. You can use the available utilities for free without signing up.",
      ],
      [
        "Is my code processed in my browser?",
        "Yes. JSON, HTML, and CSS inputs are processed in browser memory. ToolNest can separately save your favorite and recent tool IDs on your device.",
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
      "Browse the full ToolNest directory for text, SEO, and other utilities, or suggest a tool for a task you handle often.",
  },
  text: {
    slug: "text",
    label: "TEXT PRODUCTIVITY TOOLKIT",
    heading: "Free Online Text Tools",
    lead: "Check your word count, fix capitalization, remove repeated lines or clean up copied text. Choose the right utility for your task and work directly in your browser.",
    seo: {
      title: "Free Online Text Tools – Count, Format & Clean — ToolNest",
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
    stepsHeading: "How to Use ToolNest Text Tools",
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
        "Placeholder text helps designers evaluate layouts before final content is ready. A Lorem Ipsum Generator is planned for ToolNest and will appear in this category when it becomes available.",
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
        "Are ToolNest text tools free to use?",
        "Yes. The four currently available text tools are free to use and do not require an account.",
      ],
      [
        "What is the difference between Text Cleaner and Remove Duplicate Lines?",
        "Text Cleaner handles several cleanup tasks, including unwanted spaces and line breaks. Remove Duplicate Lines is designed specifically for repeated lines and provides additional matching, sorting and output options.",
      ],
      [
        "Do ToolNest text tools process text in the browser?",
        "Yes. The four available text utilities perform their text processing directly in your browser.",
      ],
      [
        "Is the Lorem Ipsum Generator available?",
        "Not yet. It is a planned addition to the Text Tools category and is currently marked as coming soon.",
      ],
    ],
    ctaHeading: "Find More Tools for Your Next Task",
    ctaText:
      "Explore ToolNest's other utilities for working with images, PDFs, code and everyday calculations. If a tool you need is missing, tell us what you would like to see.",
  },
  seo: {
    slug: "seo",
    label: "SEO OPTIMIZATION TOOLKIT",
    heading: "Free Online SEO Tools",
    lead: "Generate search metadata, prepare social sharing tags and create clean URL slugs for your website. Choose the right utility for your publishing task and work directly in your browser.",
    seo: {
      title: "Free Online SEO Tools – Tags & URL Slugs — ToolNest",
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
      "Find the right utility to prepare page metadata, social sharing tags or URL slugs. Additional tools for keyword analysis and crawler instructions are planned.",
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
    stepsHeading: "How to Use ToolNest SEO Tools",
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
            "The dedicated Keyword Density Checker is planned for ToolNest. In the meantime, the ",
            { href: "/tools/word-counter", label: "Word Counter" },
            " provides basic single-word frequency statistics.",
          ],
          [
            "A robots.txt file provides crawling instructions to compliant search engine crawlers. Our Robots.txt Generator is also planned. If you need help understanding crawler rules today, read our guide on ",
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
        "Free online SEO tools are utilities that help with specific search optimization and website publishing tasks. ToolNest currently offers tools for generating HTML metadata, social sharing tags and URL slugs.",
      ],
      [
        "Are ToolNest SEO tools free to use?",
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
        "Not yet. Both tools are planned additions to the SEO Tools category and are currently marked as coming soon.",
      ],
    ],
    ctaHeading: "Find More Tools for Your Website",
    ctaText:
      "Explore ToolNest's other free utilities for formatting code, editing text, preparing images and handling everyday digital tasks. If a tool you need is missing, tell us what you would like to see.",
  },
  image: {
    slug: "image",
    label: "IMAGE OPTIMIZATION TOOLKIT",
    heading: "Free Online Image Tools",
    lead: "Compress images privately in your browser and preview additional image utilities planned for future releases.",
    button: "Browse Image Tools",
    comingSoon: false,
    groups: ["Compression"],
    exploreText:
      "Use the available Image Compressor. Other image tools remain pending.",
    preview: "image",
    featuresHeading: "Private Browser-Based Image Processing",
    featuresText:
      "Optimize supported images locally without uploads or registration.",
    features: [
      [
        "min",
        "Real Compression",
        "Compress JPG and WebP or losslessly re-encode PNG images.",
      ],
      [
        "layers",
        "Batch Workflow",
        "Process up to 20 images and download results individually or as a ZIP.",
      ],
      [
        "shieldCheck",
        "Local & Private",
        "Image pixels remain in browser memory and are never uploaded.",
      ],
      [
        "eye",
        "Actual Previews",
        "Compare original files with their real encoded results.",
      ],
    ],
    stepsHeading: "How to Compress an Image",
    steps: [
      ["upload", "Choose an Image", "Add a supported JPG, PNG or WebP file."],
      [
        "sliders",
        "Set Compression",
        "Choose quality, format and optional resize settings.",
      ],
      [
        "download",
        "Download the Result",
        "Compare the encoded file and save it locally.",
      ],
    ],
    educationHeading: "Practical Image Optimization",
    education: [
      [
        "Choose the Right Format",
        "JPG suits photographs, PNG preserves lossless pixels and transparency, and WebP offers modern compression.",
      ],
      [
        "Balance Size and Quality",
        "Lower quality usually reduces JPG and WebP file size, while results vary with image complexity.",
      ],
      [
        "Resize When Appropriate",
        "Reducing pixel dimensions can save more bytes than encoder quality changes alone.",
      ],
      [
        "Verify the Result",
        "Use the comparison preview and byte statistics before downloading an optimized file.",
      ],
    ],
    callout:
      "Browser codecs and available memory vary by device, so output bytes can differ across browsers.",
    faqHeading: "Image Tools FAQs",
    faqs: activeFaq("image tools"),
    ctaHeading: "Optimize Images Privately.",
    ctaText:
      "Use the Image Compressor now and return as more image tools become available.",
  },
  pdf: {
    ...planned(
      "pdf",
      "PDF PRODUCTIVITY TOOLKIT",
      "Free Online PDF Tools",
      "Merge PDF documents privately in your browser and preview additional PDF utilities planned for future releases.",
      ["PDF Management"],
      "pdf",
      "PDF Tools FAQs",
      "Manage PDF Documents Privately.",
      "Use PDF Merger now and return as more PDF utilities become available.",
    ),
    button: "Browse PDF Tools",
    comingSoon: false,
    exploreHeading: "Explore PDF Tools",
    exploreText:
      "Use the available PDF Merger. Other PDF tools remain pending.",
    featuresHeading: "Practical Browser-Based PDF Processing",
    featuresText:
      "Combine documents locally with clear controls and documented compatibility limits.",
    stepsHeading: "Merge PDFs in Three Simple Steps",
    steps: [
      ["upload", "Select PDF Files", "Choose two or more PDF documents."],
      [
        "list",
        "Arrange Documents",
        "Reorder files and select the pages to include.",
      ],
      [
        "download",
        "Merge and Download",
        "Create and save the merged PDF locally.",
      ],
    ],
    educationHeading: "Working With PDF Documents Online",
    education: [
      [
        "What Is a PDF Merger?",
        "A PDF merger combines pages from multiple documents into one PDF in the selected order.",
      ],
      [
        "Selecting and Arranging Pages",
        "PDF Merger supports document reordering, custom ranges, odd or even pages and rotation.",
      ],
      [
        "Preserving Page Quality",
        "Pages are copied without rasterizing their visual content, while original page dimensions are retained.",
      ],
      [
        "Future PDF Toolkit",
        "PDF Merger is available now. Splitter, compressor, organizer and conversion tools remain planned.",
      ],
    ],
    callout:
      "Digital signatures, forms, bookmarks, attachments and other document-level features may not survive PDF merging.",
    faqHeading: "PDF Tools FAQs",
    faqs: [
      ...activeFaq("PDF tools"),
      [
        "Which PDF tool is available now?",
        "PDF Merger is currently available. All other PDF tool cards remain Coming Soon.",
      ],
    ],
    ctaHeading: "Manage PDF Documents Privately.",
    ctaText:
      "Use PDF Merger to combine, reorder, select and rotate PDF pages directly in your browser.",
  },
  calculators: {
    slug: "calculators",
    label: "EVERYDAY CALCULATION TOOLKIT",
    heading: "Free Online Calculators",
    lead: "Calculate date differences and explore practical browser-based utilities for everyday calculations.",
    button: "Browse Calculators",
    comingSoon: false,
    groups: [
      "Date & Time",
      "General Calculators",
      "Financial Calculators",
      "Health Calculators",
    ],
    exploreText:
      "Use the available calculator or preview utilities planned for future releases.",
    preview: "calculator",
    featuresHeading: "Straightforward Browser-Based Calculations",
    featuresText:
      "Clear inputs, documented conventions and useful result breakdowns.",
    features: [
      [
        "calendar",
        "Calendar Calculations",
        "Calculate date differences, date arithmetic and business days.",
      ],
      [
        "shieldCheck",
        "Browser-Based",
        "Available calculations run locally without uploading your inputs.",
      ],
      [
        "sliders",
        "Documented Options",
        "Adjust inclusion rules, working weeks and other relevant settings.",
      ],
      [
        "globe",
        "Free Access",
        "Use available calculators without registration or subscriptions.",
      ],
    ],
    stepsHeading: "Calculate in Three Simple Steps",
    steps: [
      [
        "cursor",
        "Choose a Calculator",
        "Select an available calculator for your task.",
      ],
      [
        "edit",
        "Enter Your Values",
        "Provide the dates or numbers requested by the calculator.",
      ],
      [
        "check",
        "Review the Result",
        "Check the output, conventions and detailed breakdown.",
      ],
    ],
    educationHeading: "Understanding Online Calculators",
    education: [
      [
        "What Are Online Calculators?",
        "Focused calculators help solve everyday numerical and calendar tasks directly in a browser.",
      ],
      [
        "Calendar Calculations",
        "Date calculations need real month lengths, leap-year rules and explicit boundary conventions.",
      ],
      [
        "Understanding Results",
        "Always review whether a result uses inclusive dates, calendar days, business days or estimates.",
      ],
      [
        "Future Calculator Toolkit",
        "Date Difference Calculator is available now. Other listed calculators remain planned and do not have processing interfaces.",
      ],
    ],
    callout:
      "Calculator results depend on the chosen conventions. For legal, financial, health or contractual decisions, verify the applicable rules with a qualified professional.",
    faqHeading: "Calculator FAQs",
    faqs: [
      ...activeFaq("calculators"),
      [
        "Which calculator is available now?",
        "Date Difference Calculator is currently available. Other calculator cards are marked Coming Soon.",
      ],
    ],
    ctaHeading: "Calculate Dates with Confidence",
    ctaText:
      "Use the Date Difference Calculator for calendar durations, date arithmetic and customizable business-day counts.",
  },
};

function planned(
  slug: "image" | "pdf" | "calculators",
  label: string,
  heading: string,
  lead: string,
  groups: string[],
  preview: CategoryConfig["preview"],
  faqHeading: string,
  ctaHeading: string,
  ctaText: string,
): CategoryConfig {
  const singular = slug === "calculators" ? "calculator" : slug;
  const names =
    slug === "image"
      ? "an image compressor, resizer, cropper and format converters"
      : slug === "pdf"
        ? "a PDF merger, splitter, compressor, organizer and converters"
        : "age, BMI, percentage, loan, discount and date difference calculators";
  return {
    slug,
    label,
    heading,
    lead,
    button: "Browse Planned Tools",
    comingSoon: true,
    groups,
    exploreHeading: `Explore Planned ${slug === "calculators" ? "Calculators" : `${slug.toUpperCase() === "PDF" ? "PDF" : "Image"} Tools`}`,
    exploreText: `Preview the ${singular} utilities we are planning to build.`,
    preview,
    featuresHeading: `What We Are Planning for ${slug === "calculators" ? "Calculators" : `${slug === "pdf" ? "PDF" : "Image"} Tools`}`,
    featuresText: "A look at the experience we are working toward.",
    features: [
      [
        slug === "calculators" ? "calc" : slug === "pdf" ? "file" : "image",
        "Planned Utilities",
        `A focused set of practical ${singular} tools.`,
      ],
      [
        "shieldCheck",
        "Browser-First Goal",
        "We aim to process files in your browser wherever technically possible.",
      ],
      [
        "user",
        "Made for Everyday Work",
        "Designed for clear, straightforward workflows.",
      ],
      [
        "globe",
        "Free Access, Planned",
        "Our goal is to offer essential utilities without mandatory accounts.",
      ],
    ],
    stepsHeading: `How ${slug === "calculators" ? "Calculators Are" : `${slug === "pdf" ? "PDF" : "Image"} Tools Are`} Planned to Work`,
    steps: [
      ["cursor", "Choose a Tool", `Select the ${singular} utility you need.`],
      [
        "edit",
        "Add Your Input",
        "Enter the requested values or select a file in the planned interface.",
      ],
      [
        "check",
        "Get Your Result",
        "Review the output and save it where supported.",
      ],
    ],
    educationHeading: `Why ${slug === "calculators" ? "Everyday Calculators Are Useful" : `${slug === "pdf" ? "Simple PDF Tools Help" : "Image Optimization Matters"}`}`,
    education: [
      [
        `What Are Online ${slug === "calculators" ? "Calculators" : `${slug === "pdf" ? "PDF" : "Image"} Tools`}?`,
        `Online ${singular} utilities handle common everyday tasks. They are planned for ToolNest but are not available yet.`,
      ],
      [
        "Everyday Uses",
        "Focused online utilities save time on small but frequent tasks without requiring dedicated desktop software.",
      ],
      [
        "Understanding the Results",
        "Results depend on the values or files provided and should always be reviewed before use.",
      ],
      [
        "What to Expect From the Future Toolkit",
        "We plan to start with a practical set and expand over time. No release dates have been set.",
      ],
    ],
    callout:
      slug === "calculators"
        ? "Calculators provide general estimates only. For financial or health decisions, consult a qualified professional."
        : `These tools are planned and not yet available. Nothing on this page processes ${slug === "pdf" ? "documents" : "images"} today.`,
    faqHeading,
    faqs: plannedFaq(`${singular} tools`, `Planned tools include ${names}.`),
    ctaHeading,
    ctaText,
  };
}
