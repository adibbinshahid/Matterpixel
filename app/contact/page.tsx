import type { Metadata } from "next";
import { ContactSplit } from "@/components/ContactSplit";
import { buildInquiryPrefill, getProblemPackage, usd } from "@/content/packages";
import { cleanSrc } from "@/lib/analytics";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Get a fixed quote or book a free 30-minute audit call. NDA-friendly and founder-led. Instant AI reply · human within 12h.",
  path: "/contact",
  eyebrow: "Start a project",
});

const AUTOMATE_PACKAGE = "starter-workflow";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; package?: string; stack?: string; details?: string; src?: string; service?: string }>;
}) {
  const { tab, package: packageSlug, stack, details, src, service } = await searchParams;
  // Links from the service finder arrive with what the visitor already
  // chose; it lands in the inquiry's project details.
  const prefill = buildInquiryPrefill({ packageSlug, stack, details, service });
  // The rail's fourth card: straight into the quote form with AI
  // automation already chosen. Built here so the client never ships the
  // package maths.
  const starter = getProblemPackage(AUTOMATE_PACKAGE);
  const automate = starter
    ? {
        blurb: `${starter.name} from ${usd(starter.priceFrom)}`,
        href: `/contact?tab=inquiry&package=${AUTOMATE_PACKAGE}&service=ai-automation`,
        prefill: buildInquiryPrefill({ packageSlug: AUTOMATE_PACKAGE, service: "ai-automation" }),
      }
    : undefined;
  return <ContactSplit initialTab={tab} prefill={prefill} src={cleanSrc(src)} automate={automate} />;
}
