/**
 * The one source for every "from $X" price on the site: the /services stack
 * builder, service cards and pages, the homepage engagement anchor, and the
 * quote-form pre-fill. All prices are starting points in USD, never a range
 * or a final quote. Change a number here and it changes everywhere.
 */

/** Starting price by stack item id. Business software is custom-quoted. */
export const STACK_PRICES = {
  // Automation
  workflow: 150,
  "ai-chatbot": 150,
  whatsapp: 200,
  booking: 150,
  crm: 250,
  "doc-extraction": 200,
  "ai-inbox": 150,
  "auto-reports": 100,
  // Websites, apps & software
  website: 250,
  "web-app": 300,
  // Also available
  branding: 200,
  seo: 250,
  "ai-visuals": 200,
} as const;

export type PricedStackId = keyof typeof STACK_PRICES;

/** Optional Care Plan: recurring, unchanged. */
export const CARE_PLAN = { price: 149, note: "first 6 months free · not required" } as const;

/** Lowest starting price across the automation items. */
export const AUTOMATION_FROM = Math.min(
  STACK_PRICES.workflow,
  STACK_PRICES["ai-chatbot"],
  STACK_PRICES.whatsapp,
  STACK_PRICES.booking,
  STACK_PRICES.crm,
  STACK_PRICES["doc-extraction"],
  STACK_PRICES["ai-inbox"],
  STACK_PRICES["auto-reports"],
);

/** Starting prices per service page (content/services.ts). */
export const SERVICE_FROM = {
  "ai-automation": AUTOMATION_FROM,
  "web-app-development": STACK_PRICES.website,
  "branding-identity": STACK_PRICES.branding,
  "ai-product-photography": STACK_PRICES["ai-visuals"],
  "ai-video": STACK_PRICES["ai-visuals"],
  "seo-growth": STACK_PRICES.seo,
} as const;

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
/** "From $150" — plain-text form for meta, schema and the quote pre-fill. */
export const fromUsd = (n: number) => `From ${usd(n)}`;
