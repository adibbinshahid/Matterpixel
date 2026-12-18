import { Check } from "lucide-react";
import { GiantHeading } from "@/components/GiantHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import type { Service } from "@/content/services";

type Group = { label: string; items: string[]; id?: string };

function buildGroups(service: Service): Group[] {
  return [
    { label: "What you get", items: service.deliverables },
    { label: "What we build", items: service.capabilities ?? [] },
    { label: "Business software", items: service.businessSoftware ?? [], id: "software" },
    { label: "Performance & integrations", items: [...(service.performance ?? []), ...(service.integrations ?? [])] },
    { label: "Deployment & support", items: [...(service.deployment ?? []), ...(service.ongoingSupport ?? [])] },
  ].filter((g) => g.items.length > 0);
}

/**
 * Static feature checklist grid — replaces the old hover-driven capability
 * map with a plain, scannable list a visitor can read top to bottom without
 * touching anything.
 */
export function FeatureList({ service }: { service: Service }) {
  const groups = buildGroups(service);

  return (
    <section className="relative border-t border-line bg-paper-2">
      <div className="section-shell py-[72px] lg:py-[120px]">
        <Reveal>
          <p className="label-eyebrow mb-3">
            what&rsquo;s included
          </p>
          <h2 className="max-w-2xl">
            <GiantHeading lines={["Every build, itemized."]} maxFontSize={48} />
          </h2>
        </Reveal>

        <RevealGroup className="mt-12 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2">
          {groups.map((group) => (
            <RevealItem key={group.label}>
              <h3 id={group.id} className="scroll-mt-28 text-sm font-bold uppercase tracking-[0.08em] text-ink-soft">{group.label}</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {group.items.map((item) => (
                  <li key={item} className="ico-host flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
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
  );
}
