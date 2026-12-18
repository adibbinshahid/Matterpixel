/**
 * Services — overview tiles + full detail pages. Edit here to update
 * deliverables, FAQ, or which demo builds a service links to.
 */

import { SERVICE_FROM } from "@/lib/pricing";

export type Service = {
  slug: string;
  id: string;
  title: string;
  shortDesc: string;
  /** null = custom-quoted; `customPrice` then says how it is priced. */
  startingPrice: number | null;
  customPrice?: string;
  heroClaim: string;
  intro: string;
  deliverables: string[];
  /** Optional extra breakdown sections — services that omit a field just
   * skip rendering that block on the detail page. */
  capabilities?: string[];
  performance?: string[];
  integrations?: string[];
  deployment?: string[];
  ongoingSupport?: string[];
  idealFor?: string[];
  fileDeliverables?: string[];
  addOns?: string[];
  frequentlyRequested?: string[];
  whyChooseUs?: string[];
  /** Business-software scope, rendered as its own anchored group
   * (`#software`) on the web-app detail page. The full offer has its own
   * page (`business-software`). */
  businessSoftware?: string[];
  proofNote?: string;
  /** Replaces the "see the work" line above the projects link when no
   * published project shows this service — said plainly, never implied. */
  projectsNote?: string;
  /** Replaces the projects band (line + link) entirely, e.g. to point at
   * live samples instead of the project list. */
  projectsLink?: { text: string; href: string; label: string };
  /** "Starting prices" block: problem packages (content/packages.ts) by
   * slug, so name and price come from the one source the picker uses. */
  startingPackages?: string[];
  /** "Examples" block: short cards of typical builds. */
  examples?: { title: string; desc: string }[];
  /** Published case studies that show this service, with what to look at. */
  proof?: { projectSlug: string; label: string }[];
  /** Renders the shared Ownership block (components/home/Ownership). */
  showOwnership?: boolean;
  processNote: string;
  faq: { q: string; a: string }[];
  metaKeyword: string;
};

export const services: Service[] = [
  {
    slug: "ai-automation",
    id: "01",
    title: "AI Automation",
    shortDesc:
      "Custom AI agents and workflow automation that cut manual work and connect your tools together.",
    startingPrice: SERVICE_FROM["ai-automation"],
    heroClaim: "AI automation that removes the busywork, not the judgment.",
    intro:
      "We build AI agents and automated workflows that take repetitive, manual work off your team's plate. From lead handling to internal ops, every automation is scoped around a real bottleneck and wired into the tools you already use, not a generic bot bolted on top.",
    deliverables: [
      "Workflow automation across your existing tools (CRM, email, sheets, forms)",
      "Custom AI agents for support, sales, and internal ops",
      "AI chatbots trained on your business data",
      "Zapier / n8n / Make automation pipelines",
      "API integrations between disconnected systems",
      "Document and data processing automation",
      "Internal AI tools and dashboards",
      "Testing, monitoring, and handoff documentation",
    ],
    capabilities: [
      "Lead qualification & follow-up automation",
      "AI customer support agents",
      "Internal ops & reporting automation",
      "CRM and email workflow automation",
      "Document/data extraction pipelines",
      "AI-powered internal tools",
      "Third-party API integrations",
      "Automation audits for existing stacks",
    ],
    startingPackages: ["starter-workflow", "lead-engine", "ops-automation"],
    examples: [
      { title: "Instant lead reply", desc: "Every new inquiry gets a helpful answer in seconds, day or night." },
      { title: "Missed-call text-back", desc: "A missed call triggers a text, so the lead doesn't call the next business." },
      { title: "Booking + reminders", desc: "Customers book themselves in; reminders cut the no-shows." },
      { title: "Invoice/document → spreadsheet", desc: "Invoices and forms read and typed into your sheet automatically." },
      { title: "Inbox triage + draft replies", desc: "Mail sorted by what it needs, with a reply drafted for you to send." },
      { title: "Weekly report written by AI", desc: "Your numbers pulled together and summarised in plain English." },
    ],
    showOwnership: true,
    projectsLink: { text: "Try live automation samples.", href: "/automation-samples", label: "Try the samples" },
    processNote:
      "We start by mapping where your team's time actually goes, then automate the parts that don't need a human judgment call.",
    faq: [
      {
        q: "What kind of tasks are worth automating?",
        a: "Anything repetitive, rules-based, or high-volume — lead follow-up, data entry, report generation, support triage. We'll tell you honestly if a task isn't a good automation fit.",
      },
      {
        q: "Do you build on top of tools we already use?",
        a: "Yes — we connect into your existing CRM, inbox, and spreadsheets rather than asking you to migrate to a new platform.",
      },
      {
        q: "Who maintains the automation after launch?",
        a: "We hand off full documentation, and offer ongoing monitoring and iteration if you'd rather we keep owning it.",
      },
    ],
    metaKeyword: "AI automation agency",
  },
  {
    slug: "web-app-development",
    id: "02",
    title: "Web & App Development",
    shortDesc:
      "Modern websites and web applications engineered for speed, scalability, and long-term maintainability.",
    startingPrice: SERVICE_FROM["web-app-development"],
    heroClaim: "Web and app development that ships fast and stays fast.",
    intro:
      "We build modern websites and web applications that are fast, scalable, and easy to maintain. Using Next.js and React, every project is engineered for performance, accessibility, and long-term growth, not just launch day.",
    deliverables: [
      "Next.js (App Router) or React application",
      "TypeScript-based, scalable codebase",
      "Responsive implementation across all devices",
      "Reusable component library aligned with your design system",
      "SEO and Core Web Vitals best practices",
      "CMS integration (where required)",
      "API integrations and third-party services",
      "CI-ready codebase with linting and type checks",
      "Documentation and deployment handoff",
    ],
    capabilities: [
      "Marketing websites",
      "SaaS platforms",
      "Dashboards & internal tools",
      "Landing pages",
      "E-commerce storefronts",
      "Web applications",
      "AI-powered interfaces",
      "Progressive Web Apps (PWA)",
    ],
    performance: [
      "Core Web Vitals optimization",
      "Accessibility (WCAG best practices)",
      "Technical SEO implementation",
    ],
    integrations: [
      "Headless CMS (Sanity, Contentful, Strapi, etc.)",
      "Payment gateways (Stripe, SSLCommerz, etc.)",
      "Authentication",
      "CRM integrations",
      "Analytics (GA4, PostHog, Plausible)",
    ],
    businessSoftware: [
      "Custom dashboards and admin panels",
      "Internal tools and staff portals",
      "Lightweight CRMs and booking systems",
      "Inventory, order and reporting tools",
      "Client portals with secure logins",
      "Integrations with the tools you already use",
    ],
    deployment: ["Vercel deployment", "Cloudflare configuration", "Custom domain setup", "SSL configuration"],
    ongoingSupport: ["Maintenance", "Feature development", "Performance monitoring", "Bug fixes"],
    processNote:
      "We scope in an upfront quote before writing code, so there's no scope creep mid-build.",
    faq: [
      {
        q: "What's the typical timeline?",
        a: "A focused website ships in 7–14 days; a web app takes 3–6 weeks depending on scope. You get an exact range after the free audit call, not a placeholder estimate.",
      },
      {
        q: "Do you work with an existing design, or design too?",
        a: "Both. We can build from your Figma files, or handle design and development together — the latter is usually faster since there's no handoff gap.",
      },
      {
        q: "What's the pricing model?",
        a: "Upfront quote per project after scoping, not open-ended hourly billing. You know the number before we start.",
      },
      {
        q: "Who actually writes the code?",
        a: "Founder-led, built with vetted specialists — Adib owns the build and reviews every line that ships.",
      },
    ],
    metaKeyword: "web development agency",
  },
  {
    slug: "business-software",
    id: "03",
    title: "Business Software",
    shortDesc:
      "Dashboards, internal tools, portals and lightweight CRMs built around how your business actually runs.",
    startingPrice: null,
    customPrice: "Custom quote after scope call",
    heroClaim: "Software shaped to how your business actually runs.",
    intro:
      "Off-the-shelf tools make your team work their way. We build the portal, dashboard or admin your business needs around the way you already work, with the right people seeing the right things and nothing you will never use.",
    deliverables: [
      "Client portals",
      "Internal dashboards",
      "Lightweight CRMs",
      "Admin panels",
      "Booking & intake systems",
      "Role-based access",
    ],
    integrations: [
      "Your existing CRM, inbox and spreadsheets",
      "Payments and invoicing",
      "Calendars and booking tools",
      "Authentication and single sign-on",
    ],
    ongoingSupport: ["Maintenance", "Feature development", "Monitoring", "Bug fixes"],
    proof: [
      { projectSlug: "mindwell", label: "Staff portal and patient intake" },
      { projectSlug: "shopsphere", label: "Admin panel" },
    ],
    showOwnership: true,
    processNote:
      "We start with a scope call to map who uses it and what they need to do, then send an upfront quote before any code is written.",
    faq: [
      {
        q: "How is it priced?",
        a: "Custom quote after a scope call. Once the scope is agreed the price is fixed, so it does not grow mid-build.",
      },
      {
        q: "Can it work with the tools we already use?",
        a: "Yes. We connect it to your existing CRM, inbox, spreadsheets and payment tools rather than asking you to replace them.",
      },
      {
        q: "Who owns the software?",
        a: "You do. It is built in your accounts, and you get the code, full logins and documentation.",
      },
    ],
    metaKeyword: "custom business software development",
  },
  {
    slug: "branding-identity",
    id: "04",
    title: "Branding & Identity",
    shortDesc: "Brand systems that create memorable experiences across every platform and customer interaction.",
    startingPrice: SERVICE_FROM["branding-identity"],
    heroClaim: "Brand identity systems designed to stay consistent everywhere they appear.",
    intro:
      "A brand is more than a logo. We create complete identity systems that define how your business looks, sounds, and behaves across every customer touchpoint, ensuring consistency from digital products to physical experiences.",
    deliverables: [
      "Logo system (primary, secondary, symbol, favicon)",
      "Color palette with usage specifications",
      "Typography system and hierarchy",
      "Brand voice and messaging principles",
      "Iconography and graphic elements",
      "Brand application across digital and print",
      "Brand guidelines document",
      "Asset export package",
    ],
    processNote:
      "Every identity is designed as a scalable system rather than a standalone logo. From typography and color to spacing and application rules, every decision is documented so your brand remains recognizable and consistent across websites, products, packaging, social media, presentations, and print.",
    idealFor: [
      "Startups launching a new brand",
      "Companies going through a rebrand",
      "SaaS and technology products",
      "Consumer brands",
      "Service businesses",
      "Personal brands",
    ],
    fileDeliverables: [
      "Figma source files",
      "Vector logo files (SVG, PDF, EPS, AI)",
      "PNG exports",
      "Color and typography specifications",
      "Brand Guidelines PDF",
      "Social media assets (optional)",
    ],
    addOns: [
      "Naming",
      "Tagline development",
      "Brand strategy workshop",
      "Presentation template",
      "Business card & stationery",
      "Social media kit",
      "Website design",
      "Brand launch assets",
    ],
    frequentlyRequested: [
      "New brand identity",
      "Brand refresh",
      "Logo redesign",
      "Visual identity systems",
      "Design systems for growing companies",
      "Startup brand packages",
    ],
    faq: [
      {
        q: "Do you design logos only, or full brand systems?",
        a: "Full systems. A standalone logo without color, type, and usage rules doesn't survive real-world application.",
      },
      {
        q: "Can this pair with a web build?",
        a: "It's strongest when it does — the brand system directly informs the design tokens we ship into the actual site or product.",
      },
    ],
    projectsNote: "No branding case study published yet. See the standard we build to in our projects.",
    metaKeyword: "branding and identity design",
  },
  {
    slug: "ai-product-photography",
    id: "05",
    title: "AI Product Visuals",
    shortDesc: "AI-powered product imagery with studio-quality results, delivered in a fraction of the time.",
    startingPrice: SERVICE_FROM["ai-product-photography"],
    heroClaim: "Studio-quality product photography, without the studio.",
    intro:
      "Create premium product visuals without expensive photoshoots or long production timelines. Our AI-assisted workflow combines advanced generation with meticulous manual refinement, delivering images that are polished, consistent, and ready for commercial use.",
    deliverables: [
      "Studio-style product photography on any background",
      "Lifestyle and contextual product scenes",
      "Consistent lighting, shadows, and perspective",
      "Multiple angles and compositions",
      "Marketplace, website, and social media formats",
      "High-resolution commercial-ready exports",
      "Hand-refined images, never raw AI generations",
    ],
    idealFor: [
      "E-commerce brands",
      "FMCG products",
      "Cosmetics & skincare",
      "Fashion & accessories",
      "Amazon and marketplace sellers",
      "Startups launching new products",
    ],
    fileDeliverables: [
      "High-resolution PNG/JPG exports",
      "Optimized versions for web and social",
      "Transparent-background product images (if required)",
      "Lifestyle marketing visuals",
      "Multiple aspect ratios for advertising platforms",
    ],
    whyChooseUs: [
      "Faster than traditional studio photography",
      "No studio rental or production logistics",
      "Consistent visuals across an entire product catalog",
      "Easy to update for campaigns and seasonal promotions",
      "Optimized for websites, marketplaces, and digital advertising",
    ],
    processNote:
      "Every image begins with an AI-assisted production workflow and is then refined manually for realism, lighting, composition, and brand consistency. The result is commercial-quality imagery that looks intentional rather than obviously AI-generated.",
    proofNote:
      "This workflow has been refined across 150+ projects Adib delivered as a Fiverr Top Rated Seller, and is now available directly through Matterpixel.",
    faq: [
      {
        q: "Is this fully AI-generated, or edited by a person?",
        a: "AI-assisted, hand-refined. Every image goes through manual review and correction before delivery.",
      },
      {
        q: "How fast is turnaround?",
        a: "Typically days, not weeks — that speed is the entire point of the workflow.",
      },
      {
        q: "Do you need physical product samples?",
        a: "Not always — for many products we can work from reference photos or existing catalog images.",
      },
    ],
    metaKeyword: "AI product photography service",
  },
  {
    slug: "ai-video",
    id: "05",
    title: "AI Product Video",
    shortDesc: "Cinematic AI videos that help brands communicate faster, better, and at scale.",
    startingPrice: SERVICE_FROM["ai-video"],
    heroClaim: "AI-powered video production, without the production crew.",
    intro:
      "Create high-quality marketing videos in days instead of weeks. Our AI-assisted production workflow combines scripting, motion design, and manual direction to produce polished videos that are ready for campaigns, social media, and product launches.",
    deliverables: [
      "Product showcase videos",
      "Social media short-form content",
      "AI avatars and voiceovers (optional)",
      "Script and storyboard development",
      "Motion graphics and text animation",
      "Multiple aspect ratios for every platform",
      "Hand-directed editing and refinement",
      "Commercial-ready exports",
    ],
    idealFor: [
      "Product launches",
      "Social media campaigns",
      "E-commerce brands",
      "SaaS demonstrations",
      "Brand storytelling",
      "Paid advertising",
    ],
    fileDeliverables: [
      "Export in any aspect ratio",
      "Platform-optimized versions",
      "Caption-ready files",
      "Thumbnail frames",
      "Source project (where applicable)",
    ],
    whyChooseUs: [
      "Launch campaigns faster",
      "Eliminate costly production logistics",
      "Create more content with the same budget",
      "Maintain visual consistency across campaigns",
      "Scale content production as your brand grows",
    ],
    processNote:
      "Every video begins with concept development and AI-assisted production, then undergoes manual refinement for pacing, storytelling, transitions, sound, and visual consistency. The result is content that feels intentional and brand-ready rather than obviously AI-generated.",
    faq: [
      {
        q: "What kind of video is this best for?",
        a: "Short-form product and brand content for social and ads — not long-form narrative film.",
      },
      {
        q: "How does pricing compare to a traditional shoot?",
        a: "Meaningfully lower, and turnaround is measured in days rather than the weeks a full production requires.",
      },
    ],
    metaKeyword: "AI video production service",
  },
  {
    slug: "seo-growth",
    id: "06",
    title: "SEO & Digital Marketing",
    shortDesc:
      "Search-first strategies that improve discoverability, attract qualified traffic, and support sustainable growth.",
    startingPrice: SERVICE_FROM["seo-growth"],
    heroClaim: "Digital growth driven by strategy, search, and performance marketing.",
    intro:
      "Growing online takes more than great design. We start with a one-off SEO and tracking setup that gets the fundamentals right, then, if you want it, run the ongoing marketing month by month: content, social, paid ads and reporting.",
    deliverables: [
      "Technical SEO audit and optimization",
      "On-page SEO and keyword strategy",
      "Analytics and conversion tracking setup",
      "Landing page optimization",
      "Content plan for the first 90 days",
      "Baseline performance report",
    ],
    idealFor: [
      "Businesses launching a new brand",
      "Companies looking to increase online visibility",
      "E-commerce stores",
      "Service-based businesses",
      "SaaS startups",
      "Brands scaling paid and organic marketing",
    ],
    fileDeliverables: [
      "SEO implementation roadmap",
      "Baseline performance report",
      "Content calendar",
      "Social media creative assets",
      "Ad creatives and campaign setup",
      "Keyword research and competitor analysis",
      "Conversion tracking configuration",
      "Growth recommendations",
    ],
    addOns: [
      "Google Ads and Meta Ads management (monthly)",
      "Social media content and scheduling (monthly)",
      "Email marketing campaigns (monthly)",
      "Monthly performance reports and growth reviews",
    ],
    whyChooseUs: [
      "One partner for SEO, content, social media, and paid advertising",
      "Data-driven decisions backed by analytics",
      "Consistent brand messaging across every channel",
      "Campaigns optimized for measurable business growth",
      "Clear reporting with actionable insights",
    ],
    processNote:
      "Every growth strategy starts with understanding your business goals, audience, and competitive landscape. From technical SEO and content creation to social media management and paid advertising, we focus on building a sustainable marketing system that attracts the right audience and converts them into customers.",
    faq: [
      {
        q: "Is this one-off or monthly?",
        a: "The SEO setup is a one-off upfront quote. Ongoing ads, content and reporting are optional and run monthly, scoped on the call.",
      },
      {
        q: "Do you guarantee rankings?",
        a: "No one honestly can. We guarantee the technical fundamentals — speed, structure, crawlability — that rankings depend on.",
      },
      {
        q: "Can you audit a site we didn't build?",
        a: "Yes — technical SEO audits work on any codebase.",
      },
    ],
    projectsNote: "No SEO case study published yet. Every live concept build scores 100 on Lighthouse SEO.",
    metaKeyword: "technical SEO agency",
  },
];

/**
 * The service catalogue as it's presented in listings (home carousel,
 * /services grid, contact form) — six offerings in this order; the three
 * marked `extra` are secondary and listed compactly. 1:1 with a detail
 * page in `services`, except that AI product visuals + video are sold as
 * one line and land on the photography page (the video page is still
 * reachable from there and the sitemap).
 */
export type ServiceListing = {
  /** Stable key for icons/imagery — the detail-page slug where one exists. */
  key: string;
  id: string;
  title: string;
  shortDesc: string;
  /** null = custom-quoted, matching the stack builder's "Custom quote". */
  startingPrice: number | null;
  href: string;
  /** Secondary offer: shown in the compact "Also available" row, not as a
   * main card. */
  extra?: boolean;
};

function detail(slug: string): Service {
  const service = services.find((s) => s.slug === slug);
  if (!service) throw new Error(`serviceLineup: no service "${slug}"`);
  return service;
}

export const serviceLineup: ServiceListing[] = [
  {
    key: "ai-automation",
    id: "01",
    title: "AI Automation",
    shortDesc: detail("ai-automation").shortDesc,
    startingPrice: detail("ai-automation").startingPrice,
    href: "/services/ai-automation",
  },
  {
    key: "web-app-development",
    id: "02",
    title: "Web & App Development",
    shortDesc: detail("web-app-development").shortDesc,
    startingPrice: detail("web-app-development").startingPrice,
    href: "/services/web-app-development",
  },
  {
    key: "business-software",
    id: "03",
    title: "Business Software",
    shortDesc:
      "Dashboards, internal tools, portals and lightweight CRMs built around how your business actually runs.",
    startingPrice: null,
    href: "/services/business-software",
  },
  {
    key: "branding-identity",
    extra: true,
    id: "04",
    title: "Branding & Identity",
    shortDesc: detail("branding-identity").shortDesc,
    startingPrice: detail("branding-identity").startingPrice,
    href: "/services/branding-identity",
  },
  {
    key: "ai-product-photography",
    extra: true,
    id: "05",
    title: "AI Product Visuals & Video",
    shortDesc: "Studio-quality product imagery and cinematic short-form video, AI-assisted and hand-refined.",
    startingPrice: detail("ai-product-photography").startingPrice,
    href: "/services/ai-product-photography",
  },
  {
    key: "seo-growth",
    extra: true,
    id: "06",
    title: "SEO & Digital Marketing",
    shortDesc: detail("seo-growth").shortDesc,
    startingPrice: detail("seo-growth").startingPrice,
    href: "/services/seo-growth",
  },
];

export function getServiceBySlug(slug: string) {
  return services.find((s) => s.slug === slug);
}
