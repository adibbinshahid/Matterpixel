import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { ArrowLeft, ArrowUpRight, Check, Gauge, Info, KeyRound, Smartphone } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import { PixelResolve } from "@/components/PixelResolve";
import { BrowserFrame, PhoneFrame } from "@/components/BrowserFrame";
import { LighthouseScores } from "@/components/LighthouseScores";
import type { WebsiteProject } from "@/content/projects";

function hostOf(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/**
 * The case study for a shipped site — everything from the hero's headline
 * down to the build decisions. Unchanged from when this was the only kind
 * of case study there was; it moved out of page.tsx when the AI lanes
 * arrived, because the two bodies share a shell and almost nothing else.
 *
 * It takes a `WebsiteProject`, not a `Project`. That is the point of the
 * split: `liveDemoUrl`, `lighthouse` and `admin` are read unguarded here
 * and the type is what guarantees they exist.
 */
export function WebsiteCaseStudy({ project }: { project: WebsiteProject }) {
  return (
    <>
      <PageHero
        tone="light"
        eyebrow={`${project.category} · Concept build`}
        lines={[project.name]}
        lede={project.oneLiner}
      >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-brand group"
              >
                Open the live site
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              {project.admin && (
                <a
                  href={project.admin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-line group"
                >
                  <KeyRound className="ico-glyph h-4 w-4" />
                  Open the admin panel
                </a>
              )}
            </div>
        <Link
                href="/projects"
                className="group mt-8 inline-flex w-fit items-center gap-2 text-sm font-semibold text-ink-soft transition-colors duration-300 hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-1" />
                All projects
              </Link>
      </PageHero>

      <section className="pb-16">
        <div className="section-shell">
          <Reveal delay={0.1}>
            <PixelResolve trigger="view" className="block rounded-[var(--mp-radius-md)]">
              <BrowserFrame url={hostOf(project.liveDemoUrl)} bodyClassName="aspect-[16/10]">
                <Image
                  src={project.cover}
                  alt={`${project.name} homepage`}
                  fill
                  sizes="(min-width: 1400px) 1400px, 100vw"
                  className="object-cover object-top"
                  priority
                />
              </BrowserFrame>
            </PixelResolve>
          </Reveal>
        </div>
      </section>

      {/* ── Honest framing ───────────────────────────────────────────── */}
      <section>
        <div className="section-shell">
          <Reveal>
            <div className="flex max-w-3xl items-start gap-3 border-l-2 border-blue py-2 pl-5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-ink-soft">
                <span className="font-semibold text-ink">This is a concept build.</span>{" "}
                {project.name} was scoped, designed, and shipped by Matterpixel against a brief we
                set ourselves — there is no client behind it and we don&rsquo;t pretend otherwise.
                Everything described below is live at{" "}
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue underline underline-offset-4"
                >
                  {hostOf(project.liveDemoUrl)}
                </a>{" "}
                and can be clicked through, including the admin panel.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Brief / problem / solution ───────────────────────────────── */}
      <section className="py-[72px] lg:py-[120px]">
        <div className="section-shell">
          <RevealGroup className="grid gap-x-12 gap-y-12 lg:grid-cols-3">
            {[
              { label: "The brief", body: project.brief },
              { label: "The problem", body: project.problem },
              { label: "What we built", body: project.solution },
            ].map((block, i) => (
              <RevealItem key={block.label}>
                <p className="label-eyebrow">
                  [ {String(i + 1).padStart(2, "0")} ] {block.label}
                </p>
                <p className="mt-5 leading-relaxed text-ink-soft">{block.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── Measured performance ─────────────────────────────────────── */}
      <section className="border-y border-line bg-paper-2 py-[72px] lg:py-[120px]">
        <div className="section-shell">
          <Reveal>
            <p className="ico-host label-eyebrow flex items-center gap-2">
              <Gauge className="ico-glyph h-3.5 w-3.5" aria-hidden="true" />
              Measured, not claimed
            </p>
            <h2 className="mt-4 max-w-2xl text-h2 text-ink">
              We ran the numbers against the live site, and we&rsquo;ll show you the method.
            </h2>
          </Reveal>

          {/* All four categories on one row, in Lighthouse's own ring form
              and against its own 90/50 pass/average/fail bands — a prospect
              who runs the audit themselves should land on the same picture
              they are looking at here. The band colours are the site's
              rather than PageSpeed's; see LighthouseScores for why that
              swap changes the palette and not the reading. The field
              metrics sit beside them as supporting text rather than as two
              more gauges, because a time and a ratio have no 0-100 scale to
              draw an arc against. */}
          <Reveal delay={0.05} className="mt-12">
            <div className="flex flex-col gap-10 rounded-[var(--mp-radius-md)] border border-line bg-paper p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
              <LighthouseScores scores={project.lighthouse} size="lg" />

              <dl className="flex gap-8 border-line lg:border-l lg:pl-12">
                {project.fieldMetrics.map((m) => (
                  <div key={m.label} className="flex flex-col gap-1">
                    <dd className="text-3xl font-extrabold tracking-tight text-blue">{m.value}</dd>
                    <dt className="text-sm font-semibold text-ink">{m.label}</dt>
                    <span className="text-xs text-ink-soft">{m.note}</span>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-10 max-w-2xl text-sm leading-relaxed text-ink-soft">
              {project.metricsMethod}
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── What's inside ────────────────────────────────────────────── */}
      <section className="py-[72px] lg:py-[120px]">
        <div className="section-shell">
          <Reveal>
            <p className="label-eyebrow">What&rsquo;s inside</p>
            <h2 className="mt-4 max-w-2xl text-h2 text-ink">
              Every one of these is on the live site. Go and check.
            </h2>
          </Reveal>

          <RevealGroup className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {project.features.map((f) => (
              <RevealItem key={f.title}>
                <div className="ico-host flex items-start gap-3">
                  <span className="ico-chip mt-0.5 h-7 w-7"><Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /></span>
                  <div>
                    <h3 className="text-h3 text-h3-strong text-ink">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.body}</p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── Gallery ──────────────────────────────────────────────────── */}
      <section className="border-t border-line py-[72px] lg:py-[120px]">
        <div className="section-shell">
          <Reveal>
            <p className="label-eyebrow">Inside the build</p>
            <h2 className="mt-4 max-w-2xl text-h2 text-ink">Screens from the live site.</h2>
          </Reveal>

          <RevealGroup className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2">
            {project.gallery.map((shot) => (
              <RevealItem key={shot.src}>
                <PixelResolve trigger="view" className="block rounded-[var(--mp-radius-md)]">
                  <BrowserFrame
                    url={hostOf(shot.url ?? project.liveDemoUrl)}
                    bodyClassName="aspect-[16/10]"
                  >
                    <Image
                      src={shot.src}
                      alt={shot.caption}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover object-top"
                    />
                  </BrowserFrame>
                </PixelResolve>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">{shot.caption}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── Mobile ───────────────────────────────────────────────────── */}
      <section className="border-t border-line py-[72px] lg:py-[120px]">
        <div className="section-shell grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="ico-host label-eyebrow flex items-center gap-2">
              <Smartphone className="ico-glyph h-3.5 w-3.5" aria-hidden="true" />
              On a phone
            </p>
            <h2 className="mt-4 text-h2 text-ink">
              The same build, not a stripped-down version of it.
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-ink-soft">
              This is an unedited capture at 390&nbsp;&times;&nbsp;844 — the iPhone viewport most
              of your traffic will arrive on. Nothing is hidden to make the small screen behave:
              the same navigation, the same actions, the same content, laid out for the hand
              instead of the desk.
            </p>
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue transition-transform duration-300 hover:scale-105"
            >
              Open it on your own phone
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </Reveal>

          <Reveal delay={0.1} className="flex justify-center lg:justify-end">
            <PhoneFrame className="w-full max-w-[280px]">
              <Image
                src={project.mobile}
                alt={`${project.name} on a phone`}
                width={780}
                height={1688}
                sizes="280px"
                className="h-auto w-full"
              />
            </PhoneFrame>
          </Reveal>
        </div>
      </section>

      {/* ── Admin panel ──────────────────────────────────────────────── */}
      {project.admin && (
        <section className="border-y border-line bg-paper-2 py-[72px] lg:py-[120px]">
          <div className="section-shell">
            <Reveal>
              <p className="ico-host label-eyebrow flex items-center gap-2">
                <KeyRound className="ico-glyph h-3.5 w-3.5" aria-hidden="true" />
                The owner&rsquo;s side
              </p>
              <h2 className="mt-4 max-w-2xl text-h2 text-ink">
                A site nobody can update is a brochure. Here&rsquo;s the back office.
              </h2>
              <p className="mt-5 max-w-2xl leading-relaxed text-ink-soft">
                {project.name} ships with a working admin panel, and we&rsquo;re handing you the
                keys rather than describing it. Sign in and change something — {project.admin.note}
              </p>
            </Reveal>

            <Reveal delay={0.1} className="mt-10">
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                <a
                  href={project.admin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand group"
                >
                  Open the admin panel
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <dl className="flex flex-wrap items-center gap-x-8 gap-y-2 font-mono text-sm">
                  <div className="flex items-center gap-2">
                    <dt className="text-ink-soft">user</dt>
                    <dd className="font-semibold text-ink">{project.admin.user}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="text-ink-soft">pass</dt>
                    <dd className="font-semibold text-ink">{project.admin.pass}</dd>
                  </div>
                </dl>
              </div>
            </Reveal>

            <Reveal delay={0.15} className="mt-12">
              <BrowserFrame
                url={hostOf(project.admin.url)}
                bodyClassName="aspect-[16/10]"
              >
                <Image
                  src={`/projects/${project.slug}/admin.webp`}
                  alt={`${project.name} admin dashboard`}
                  fill
                  sizes="(min-width: 1400px) 1400px, 100vw"
                  className="object-cover object-top"
                />
              </BrowserFrame>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── Build decisions + stack ──────────────────────────────────── */}
      <section className="py-[72px] lg:py-[120px]">
        <div className="section-shell grid gap-x-16 gap-y-14 lg:grid-cols-3">
          <Reveal className="lg:col-span-1">
            <p className="label-eyebrow">How it was built</p>
            <h2 className="mt-4 text-h2 text-ink">The decisions that made the difference.</h2>
            <div className="mt-8 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="inline-block rounded-full border border-line bg-paper-2 px-3.5 py-1.5 text-xs font-semibold text-ink"
                >
                  {tech}
                </span>
              ))}
            </div>
          </Reveal>

          <RevealGroup className="grid gap-10 lg:col-span-2">
            {project.decisions.map((d, i) => (
              <RevealItem key={d.title} className="border-t border-line pt-6">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-blue">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-h3 text-h3-strong text-ink">{d.title}</h3>
                    <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">{d.body}</p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

    </>
  );
}
