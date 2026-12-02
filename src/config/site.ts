export const siteConfig = {
  name: "ToolNest",
  tagline: "All your tools. One place.",
  description:
    "Free browser-based tools for developers, writers, SEO professionals, students and everyday digital tasks.",
  url: process.env.NEXT_PUBLIC_SITE_URL,
  socialImage: {
    url: "/toolnest-social-preview.jpg",
    width: 1200,
    height: 630,
    alt: "ToolNest — All your tools. One place.",
  },
  routes: {
    home: "/",
    tools: "/tools",
    categories: "/tools/category/[slug]",
    tool: "/tools/[slug]",
    blog: "/blog",
    about: "/about",
    contact: "/contact",
    search: "/search",
    privacyPolicy: "/privacy-policy",
    termsAndConditions: "/terms-and-conditions",
    disclaimer: "/disclaimer",
  },
  futureRoutes: [],
} as const;
