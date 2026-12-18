import type { Metadata } from "next";
import Link from "next/link";
import { FileText, GitBranch, Globe, KeyRound, PhoneCall, Server, Workflow, type LucideIcon } from "lucide-react";
import { DarkPage } from "@/components/DarkPage";
import { PageHero } from "@/components/PageHero";
import { ClosingCta } from "@/components/home/ClosingCta";
import { Hl } from "@/components/home/Hl";
import { PixelSection } from "@/components/home/PixelSection";
import { SectionHeading } from "@/components/home/SectionHeading";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Handover checklist",
  description: "What you get at the end of every Matterpixel project: access, docs and a call, so you can run it without us.",
  path: "/handover",
});

const ITEMS: { icon: LucideIcon; title: string; what: string; why: string }[] = [
  {
    icon: GitBranch,
    title: "Repo access",
    what: "The full codebase and commit history, moved into a repository under your account with you as admin.",
    why: "Any developer can pick it up. Nothing depends on our login.",
  },
  {
    icon: Globe,
    title: "Domain / DNS",
    what: "Registrar login in your name and every DNS record written down: web, email and verification entries.",
    why: "Your domain and email keep working whatever happens next.",
  },
  {
    icon: Server,
    title: "Hosting",
    what: "The live site or app deployed from your hosting account, billed to you, with environment variables and deploy steps listed.",
    why: "You can redeploy, roll back or move hosts yourself.",
  },
  {
    icon: Workflow,
    title: "n8n / automation exports",
    what: "Every workflow exported as a file, with a map of the credentials, triggers and apps each one touches.",
    why: "Restore or rebuild on any n8n instance without starting from zero.",
  },
  {
    icon: KeyRound,
    title: "API keys and billing owners",
    what: "A register of every key and subscription: who issued it, what it unlocks and whose card pays for it. Keys are reissued into your accounts.",
    why: "You see every bill and can cancel any tool without asking us.",
  },
  {
    icon: FileText,
    title: "Written docs",
    what: "How it is built, how to edit content, how to deploy and what to check first when something breaks.",
    why: "Written so a new developer can take over within a day.",
  },
  {
    icon: PhoneCall,
    title: "30-min handover call",
    what: "A live walkthrough of the build and the docs, with time to ask whatever is unclear.",
    why: "You leave knowing where everything is and who to call for what.",
  },
];

const STEPS = [
  {
    when: "Before launch",
    title: "Access audit",
    body: "We list every account the project touches and who owns each one. Anything still in our name is flagged and moved.",
  },
  {
    when: "At launch",
    title: "Transfer",
    body: "Repo, domain, hosting and automations move to your accounts. Keys are rotated so the old ones stop working.",
  },
  {
    when: "After launch",
    title: "Docs and call",
    body: "You get the written handover and a 30-minute walkthrough. Then it is yours to run, with or without us.",
  },
];

const HOLDERS = [
  { asset: "Code", lives: "Your repository", holder: "You" },
  { asset: "Domain and DNS", lives: "Your registrar", holder: "You" },
  { asset: "Hosting and deploys", lives: "Your hosting account", holder: "You" },
  { asset: "Automations", lives: "Your n8n and app accounts", holder: "You" },
  { asset: "Tool subscriptions", lives: "Billed to you by each provider", holder: "You" },
];

export default function HandoverPage() {
  return (
    <DarkPage>
      <PageHero
        tone="light"
        seam
        eyebrow="Handover"
        lines={[
          "Everything you need",
          <>
            to run it <Hl tone="magenta">without us</Hl>.
          </>,
        ]}
        lede="Every project ends with the same handover: your accounts, your access and a written guide. Seven things, checked off together before we call it done."
        aside={
          <dl className="grid grid-cols-3 gap-3">
            {[
              ["7", "items on every handover"],
              ["1 day", "for a new developer to take over"],
              ["0", "lock-in, leave anytime"],
            ].map(([n, label]) => (
              <div key={label} className="grid-box rounded-[20px] p-4 lg:p-5">
                <dt className="text-[clamp(1.5rem,1.1rem+1.2vw,2.25rem)] font-bold leading-none tracking-[-0.02em] text-ink">{n}</dt>
                <dd className="mt-2 text-sm leading-snug text-ink-soft">{label}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <PixelSection tone="dark" className="home-section" labelledBy="handover-list-title">
        <div className="home-shell">
          <SectionHeading
            id="handover-list-title"
            eyebrow="The checklist"
            title={
              <>
                Seven things, <Hl tone="blue">handed over</Hl>.
              </>
            }
            lede="Each one is ticked off with you, so nothing is left in our name or on our card."
          />
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
            {ITEMS.map(({ icon: Icon, title, what, why }, i) => (
              <li key={title} className={`ico-host ${i < 4 ? "lg:col-span-3" : "lg:col-span-4"}`}>
                <div className="grid-box flex h-full flex-col gap-4 rounded-[20px] p-5 lg:p-6">
                  <span className="flex items-start justify-between">
                    <span className="ico-chip h-10 w-10 lg:h-12 lg:w-12">
                      <Icon className="h-[18px] w-[18px] lg:h-5 lg:w-5" aria-hidden="true" />
                    </span>
                    <span aria-hidden="true" className="text-xs font-medium tabular-nums tracking-[0.14em] text-ink-soft">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <h3 className="text-base font-semibold leading-snug text-ink lg:text-lg">{title}</h3>
                  <p className="text-[0.9375rem] leading-relaxed text-ink-soft">{what}</p>
                  <p className="mt-auto border-t border-line pt-4 text-sm leading-relaxed text-ink">
                    <span className="mr-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">So</span>
                    {why}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </PixelSection>

      <PixelSection tone="blue" className="home-section" labelledBy="handover-steps-title">
        <div className="home-shell">
          <SectionHeading
            id="handover-steps-title"
            eyebrow="How it goes"
            title="Three steps, no surprises."
            lede="Handover is not a scramble at the end. It starts before launch."
          />
          <ol className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3 lg:gap-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-[20px] border border-white/25 bg-white/10 p-5 backdrop-blur-sm lg:p-6">
                <p className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-white/80">
                  {s.when}
                  <span aria-hidden="true" className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                </p>
                <h3 className="mt-4 text-xl font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/90">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </PixelSection>

      <PixelSection tone="light" className="home-section" labelledBy="handover-holders-title">
        <div className="home-shell">
          <SectionHeading
            id="handover-holders-title"
            eyebrow="Who holds what"
            title={
              <>
                After handover, <Hl tone="magenta">you</Hl> hold all of it.
              </>
            }
            lede="Nothing needed to run the project stays with us. A Care Plan is optional, and you can stop it anytime and keep everything."
          />
          <div className="mt-8 overflow-hidden rounded-[20px] border border-line bg-paper-2">
            <table className="w-full text-left text-[0.9375rem]">
              <caption className="sr-only">Who holds each part of the project after handover</caption>
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-[0.14em] text-ink-soft">
                  <th scope="col" className="px-5 py-3 font-semibold lg:px-6">Asset</th>
                  <th scope="col" className="hidden px-5 py-3 font-semibold sm:table-cell lg:px-6">Lives in</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold lg:px-6">Owner</th>
                </tr>
              </thead>
              <tbody>
                {HOLDERS.map((r) => (
                  <tr key={r.asset} className="border-b border-line last:border-0">
                    <th scope="row" className="px-5 py-4 font-semibold text-ink lg:px-6">
                      {r.asset}
                      <span className="mt-0.5 block text-sm font-normal text-ink-soft sm:hidden">{r.lives}</span>
                    </th>
                    <td className="hidden px-5 py-4 text-ink-soft sm:table-cell lg:px-6">{r.lives}</td>
                    <td className="px-5 py-4 text-right font-semibold text-ink lg:px-6">{r.holder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-sm text-ink-soft">
            Want the full terms?{" "}
            <Link href="/services/ai-automation" className="font-semibold underline underline-offset-4 transition-colors hover:text-ink">
              See how ownership works →
            </Link>
          </p>
        </div>
      </PixelSection>

      <ClosingCta eyebrow="Questions" title={<>Talk to the person who runs it.</>} />
    </DarkPage>
  );
}
