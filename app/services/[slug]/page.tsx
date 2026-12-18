import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  CalendarCheck,
  Check,
  Clock,
  FileSpreadsheet,
  Inbox,
  PhoneMissed,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { services, getServiceBySlug, type Service } from "@/content/services";
import { getProblemPackage, usd } from "@/content/packages";
import { getProjectBySlug } from "@/content/projects";
import { Ownership } from "@/components/home/Ownership";
import { siteUrl } from "@/content/siteConfig";
import { CtaLink } from "@/components/CtaLink";
import { WebDevServicePage } from "@/components/services/webdev/WebDevServicePage";
import { LightPage } from "@/components/LightPage";
import { PageHero } from "@/components/PageHero";
import { ClosingCta } from "@/components/home/ClosingCta";
import { Hl } from "@/components/home/Hl";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import type { ServiceSlug } from "@/lib/schema";

/** The quote form's service for each service page, so its quote CTAs
 * arrive with the service already picked. */
const QUOTE_SERVICE: Record<string, ServiceSlug> = {
  "web-app-development": "website",
  "ai-automation": "ai-automation",
  "business-software": "web-app",
  "branding-identity": "brand-visuals",
  "ai-product-photography": "brand-visuals",
  "ai-video": "brand-visuals",
  "seo-growth": "other",
};

const WHY_MATTERPIXEL = [
  "Founder-led from strategy to final delivery",
  "Every decision tied to measurable business outcomes",
  "Fast execution without sacrificing craft",
  "One creative partner across design, AI, and development",
  "Transparent pricing and clear timelines",
];

/** One icon per example card, in the order the service lists them. */
const EXAMPLE_ICONS: LucideIcon[] = [Zap, PhoneMissed, CalendarCheck, FileSpreadsheet, Inbox, BarChart3];

/** "AI Automation" → "AI automation", for use mid-sentence: acronyms keep
 * their capitals, every other word is lowercased. */
function midSentence(title: string) {
  return title
    .split(" ")
    .map((word) => (/^[A-Z]{2,}$/.test(word) ? word : word.toLowerCase()))
    .join(" ");
}

function priceLine(service: Service) {
  return service.startingPrice === null
    ? `${service.customPrice ?? "Custom quote"}.`
    : `Upfront quote from $${service.startingPrice.toLocaleString("en-US")}.`;
}

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};
  return {
    ...pageMetadata({
      title: service.title,
      description: `${service.shortDesc} ${priceLine(service)}`,
      path: `/services/${service.slug}`,
      eyebrow: "Service",
    }),
    keywords: [service.metaKeyword],
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const serviceUrl = `${siteUrl}/services/${service.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.title,
        serviceType: service.title,
        description: service.intro,
        provider: { "@id": `${siteUrl}/#organization` },
        areaServed: "Worldwide",
        url: serviceUrl,
        // A custom-quoted service has no price to state, so no Offer.
        ...(service.startingPrice !== null && {
          offers: {
            "@type": "Offer",
            priceCurrency: "USD",
            price: service.startingPrice,
            priceSpecification: {
              "@type": "PriceSpecification",
              priceCurrency: "USD",
              minPrice: service.startingPrice,
            },
            url: serviceUrl,
          },
        }),
      },
      breadcrumbJsonLd([
        { name: "Services", path: "/services" },
        { name: service.title, path: `/services/${service.slug}` },
      ]),
    ],
  };

  if (service.slug === "web-app-development") {
    return (
      <LightPage closing={<ClosingCta eyebrow="Web & App Development" title="Got something worth building?" service={QUOTE_SERVICE[service.slug]} />}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <WebDevServicePage service={service} />
      </LightPage>
    );
  }

  const breakdownSections = [
    { title: "Capabilities", items: service.capabilities },
    { title: "Performance", items: service.performance },
    { title: "Integrations", items: service.integrations },
    { title: "Deployment", items: service.deployment },
    { title: "Optional ongoing support", items: service.ongoingSupport },
    { title: "Ideal for", items: service.idealFor },
    { title: "Deliverables", items: service.fileDeliverables },
    { title: "Optional add-ons", items: service.addOns },
    { title: "Frequently requested", items: service.frequentlyRequested },
    { title: "Why choose this service", items: service.whyChooseUs },
  ].filter((s): s is { title: string; items: string[] } => !!s.items?.length);

  const startingPackages = (service.startingPackages ?? [])
    .map((slug) => getProblemPackage(slug))
    .filter((p): p is NonNullable<typeof p> => !!p);
  const proof = (service.proof ?? [])
    .map(({ projectSlug, label }) => {
      const project = getProjectBySlug(projectSlug);
      return project && { href: `/projects/${project.slug}`, name: project.name, cover: project.cover, label };
    })
    .filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <LightPage
      closing={
        <ClosingCta
          service={QUOTE_SERVICE[service.slug]}
          eyebrow={service.title}
          title={
            <>
              Ready to talk <Hl tone="blue">{midSentence(service.title)}</Hl>?
            </>
          }
          lede="Book a free audit call and we'll show you what's worth building first, with an upfront quote to follow."
        />
      }
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero
        tone="light"
        eyebrow={`${service.id} · ${service.title}`}
        lines={[service.heroClaim]}
        lede={service.intro}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <CtaLink section="hero" cta="book" />
          <CtaLink
            section="hero"
            cta="quote"
            params={{ service: QUOTE_SERVICE[service.slug] }}
            variant="text"
            className="text-ink"
          />
        </div>
        <Link
          href="/services"
          className="group mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors duration-300 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-1" />
          All services
        </Link>
      </PageHero>

      <section className="border-t border-line py-[72px] lg:py-[120px]">
        <div className="section-shell grid gap-16 lg:grid-cols-2">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight text-ink">What&rsquo;s included</h2>
            <ul className="mt-6 flex flex-col gap-4">
              {service.deliverables.map((d) => (
                <li key={d} className="ico-host flex items-start gap-3 text-ink-soft">
                  <span className="ico-chip mt-0.5 h-6 w-6"><Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /></span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <h2 className="text-2xl font-bold tracking-tight text-ink">Why Matterpixel</h2>
            <ul className="mt-6 flex flex-col gap-4">
              {WHY_MATTERPIXEL.map((w) => (
                <li key={w} className="ico-host flex items-start gap-3 text-ink-soft">
                  <span className="ico-chip ico-chip--magenta mt-0.5 h-6 w-6"><Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /></span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-[20px] border border-line bg-paper-2 p-5 text-sm leading-relaxed text-ink-soft">
              {service.processNote}
            </p>
            {service.proofNote && (
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">{service.proofNote}</p>
            )}
          </Reveal>
        </div>
      </section>

      {service.examples && service.examples.length > 0 && (
        <section className="border-t border-line py-[72px] lg:py-[120px]">
          <div className="section-shell">
            <Reveal>
              <p className="label-eyebrow mb-6">Examples</p>
              <h2 className="text-3xl font-bold tracking-tight text-ink">What this looks like in a real business.</h2>
            </Reveal>
            <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {service.examples.map((example, i) => {
                const Icon = EXAMPLE_ICONS[i] ?? Zap;
                return (
                  <RevealItem key={example.title}>
                    <div className="ico-host flex h-full flex-col gap-3 rounded-[20px] border border-line bg-paper-2 p-5">
                      <span className="ico-chip h-10 w-10">
                        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <h3 className="text-base font-bold tracking-tight text-ink">{example.title}</h3>
                      <p className="text-sm leading-relaxed text-ink-soft">{example.desc}</p>
                    </div>
                  </RevealItem>
                );
              })}
            </RevealGroup>
          </div>
        </section>
      )}

      {(startingPackages.length > 0 || service.customPrice) && (
        <section className="border-t border-line py-[72px] lg:py-[120px]">
          <div className="section-shell">
            <Reveal>
              <p className="label-eyebrow mb-6">{startingPackages.length > 0 ? "Starting prices" : "Price"}</p>
              <h2 className="text-3xl font-bold tracking-tight text-ink">
                {startingPackages.length > 0 ? "Know the price before we build." : service.customPrice}
              </h2>
              {startingPackages.length === 0 && (
                <p className="mt-4 max-w-2xl text-ink-soft">
                  Every build is different, so we price it once we know the scope. The quote is fixed before work starts.
                </p>
              )}
            </Reveal>
            {startingPackages.length > 0 ? (
              <RevealGroup className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
                {startingPackages.map((pkg) => (
                  <RevealItem key={pkg.slug}>
                    <div className="flex h-full flex-col rounded-[20px] border border-line bg-paper-2 p-6">
                      <h3 className="text-sm font-bold text-magenta">{pkg.name}</h3>
                      <p className="mt-2 text-ink-soft">
                        From <span className="font-avenir text-3xl font-extrabold tracking-tight text-ink">{usd(pkg.priceFrom)}</span>
                      </p>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{pkg.headline}</p>
                      <p className="ico-host mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Clock className="ico-glyph h-3.5 w-3.5 text-blue" aria-hidden="true" />
                        {pkg.timeline}
                      </p>
                      <CtaLink
                        section="service-prices"
                        cta="quote"
                        params={{ package: pkg.slug }}
                        variant="text"
                        className="self-start text-ink"
                      />
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            ) : (
              <Reveal delay={0.1} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <CtaLink section="service-price" cta="book" />
                <CtaLink
                  section="service-price"
                  cta="quote"
                  params={{ service: QUOTE_SERVICE[service.slug] }}
                  variant="text"
                  className="text-ink"
                />
              </Reveal>
            )}
          </div>
        </section>
      )}

      {proof.length > 0 && (
        <section className="border-t border-line py-[72px] lg:py-[120px]">
          <div className="section-shell">
            <Reveal>
              <p className="label-eyebrow mb-6">Proof</p>
              <h2 className="text-3xl font-bold tracking-tight text-ink">See it in our builds.</h2>
            </Reveal>
            <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {proof.map((p) => (
                <RevealItem key={p.href}>
                  <Link
                    href={p.href}
                    className="group flex h-full items-center gap-4 rounded-[20px] border border-line bg-paper-2 p-3 pr-5 transition-colors duration-300 hover:border-blue"
                  >
                    <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-paper">
                      <Image src={p.cover} alt="" fill sizes="112px" className="object-cover object-top" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-base font-bold text-ink">{p.name}</span>
                      <span className="mt-0.5 text-sm text-ink-soft">{p.label}</span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                      aria-hidden="true"
                    />
                  </Link>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}

      {service.showOwnership && <Ownership className="border-t border-line py-[72px] lg:py-[120px]" />}

      {breakdownSections.length > 0 && (
        <section className="border-t border-line py-[72px] lg:py-[120px]">
          <div className="section-shell">
            <RevealGroup className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
              {breakdownSections.map(({ title, items }) => (
                <RevealItem key={title}>
                  <h3 className="text-lg font-bold tracking-tight text-ink">{title}</h3>
                  <ul className="mt-4 flex flex-col gap-3">
                    {items.map((item) => (
                      <li key={item} className="ico-host flex items-start gap-3 text-sm text-ink-soft">
                        <span className="ico-chip mt-px h-5 w-5"><Check className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" /></span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}

      {/* Pages with their own proof section already link the work. */}
      {proof.length === 0 && (
        <section className="border-t border-line bg-paper-2 py-10">
          <Reveal className="section-shell flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {service.projectsLink?.text ?? service.projectsNote ?? "See the work behind the promise — visit our projects."}
            </h2>
            <Link href={service.projectsLink?.href ?? "/projects"} className="btn-outline group shrink-0">
              {service.projectsLink?.label ?? "View all projects"}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </section>
      )}

      <section className="border-t border-line py-[72px] lg:py-[120px]">
        <div className="section-shell">
          <Reveal>
            <p className="label-eyebrow mb-6">FAQ</p>
            <h2 className="mb-8 text-3xl font-bold tracking-tight text-ink">
              Questions worth asking before you buy this.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Accordion items={service.faq} />
          </Reveal>
        </div>
      </section>

    </LightPage>
  );
}
