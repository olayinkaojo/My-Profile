import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import Section, { KV } from "@/components/Section"
import ArchitectureDiagram from "@/components/ArchitectureDiagram"
import RiskSimulator from "@/components/RiskSimulator"
import { projects, siteUrl } from "@/lib/data"

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = projects.find((x) => x.slug === slug)
  if (!p) return {}
  const url = `${siteUrl}/work/${p.slug}`
  const og = `${siteUrl}/writing/og?title=${encodeURIComponent(p.title)}&tags=${encodeURIComponent([p.language, "Case study"].join(","))}`
  return {
    title: `${p.title} — case study`,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { title: p.title, description: p.summary, url, type: "article", images: [{ url: og, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary, images: [og] },
  }
}

const host = (u: string) => u.replace(/^https?:\/\//, "")

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params
  const i = projects.findIndex((p) => p.slug === slug)
  if (i < 0) notFound()
  const p = projects[i]
  const next = projects[(i + 1) % projects.length]
  const hasSim = p.slug === "securepay-verify"

  return (
    <>
      <Nav />
      <main id="main" className="pt-[var(--nav-h)]">
        {/* Header */}
        <header className="mx-auto grid max-w-frame grid-cols-1 border-x border-rule lg:grid-cols-12">
          <aside className="order-2 border-t border-rule px-6 py-8 lg:order-1 lg:col-span-3 lg:border-r lg:border-t-0 lg:px-8 lg:py-24">
            <div className="flex flex-col gap-1.5">
              <Link href="/#work" className="label mb-6 transition-colors duration-150 ease-snap hover:text-fg">
                ← All work
              </Link>
              <KV k="status">
                <span className="inline-flex items-center gap-2 text-fg">
                  {p.status === "production" && <span className="dot" aria-hidden />}
                  {p.status}
                </span>
              </KV>
              <KV k="lang">{p.language.toLowerCase()}</KV>
              <KV k="updated">
                <span className="tnum">{p.updated}</span>
              </KV>
              <KV k="repo">
                {p.repoPrivate ? (
                  "private · client work"
                ) : (
                  <a href={p.repo} target="_blank" rel="noopener noreferrer" className="link">
                    {host(p.repo).replace("github.com/", "")}
                  </a>
                )}
              </KV>
              {p.live && (
                <KV k="live">
                  <a href={p.live} target="_blank" rel="noopener noreferrer" className="link">
                    {host(p.live)}
                  </a>
                </KV>
              )}
            </div>
          </aside>
          <div className="order-1 min-w-0 px-6 pb-12 pt-16 lg:order-2 lg:col-span-9 lg:px-12 lg:pb-24 lg:pt-24">
            <p className="label tnum">Case study {p.number}</p>
            <h1 className="display mt-6 text-fg">{p.title}</h1>
            <p className="mt-8 max-w-[44ch] text-[clamp(1.125rem,2vw,1.375rem)] leading-snug tracking-[-0.01em] text-fg-2">{p.summary}</p>
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Stack">
              {p.stack.map((s) => (
                <li key={s} className="tag">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </header>

        <Section id="problem" index="01" name="Problem & threat model">
          <h2 className="h2 text-fg">The problem</h2>
          <div className="prose-col mt-8 flex flex-col gap-5 text-lg leading-relaxed text-fg-2">
            {p.problem.map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
          </div>

          <h3 className="label mt-16">Threats and controls</h3>
          <div className="mt-4 hidden grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-10 border-t border-rule py-3 md:grid" aria-hidden>
            <span className="meta">threat</span>
            <span className="meta">control</span>
          </div>
          <dl>
            {p.threats.map((t) => (
              <div key={t.threat} className="grid grid-cols-1 gap-2 border-b border-rule py-5 first:border-t md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10">
                <dt className="text-[0.9375rem] font-medium leading-snug text-fg">{t.threat}</dt>
                <dd className="text-[0.9375rem] leading-relaxed text-fg-2">{t.control}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="architecture" index="02" name="System architecture">
          <h2 className="h2 text-fg">How data moves</h2>
          <div className="mt-10">
            <ArchitectureDiagram diagram={p.diagram} id={`dg-${p.slug}`} title={`${p.title} architecture`} caption={p.diagramCaption} />
          </div>
        </Section>

        {hasSim && (
          <Section
            id="simulator"
            index="02.1"
            name="Live rule engine"
            meta={
              <>
                <KV k="source">internal/rules/engine.go</KV>
                <KV k="runs">in your browser</KV>
              </>
            }
          >
            <h2 className="h2 text-fg">Try to get a payment through.</h2>
            <p className="prose-col mt-6 text-fg-2">
              A TypeScript port of the Go rules engine and GeoIP stub, with the five seeded users from the README. Run the baseline
              poisoning payload and watch the user&apos;s history stay unchanged while flagged rows accumulate.
            </p>
            <div className="mt-10">
              <RiskSimulator />
            </div>
          </Section>
        )}

        <Section id="tradeoffs" index="03" name="Engineering trade-offs">
          <h2 className="h2 text-fg">Decisions that cost something</h2>
          <ol className="mt-12 border-t border-rule">
            {p.tradeoffs.map((t, n) => (
              <li key={t.decision} className="grid grid-cols-1 gap-4 border-b border-rule py-8 md:grid-cols-[2.5rem_1fr]">
                <span className="meta tnum">{String(n + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="h3 text-fg">{t.decision}</h3>
                  <dl className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-10">
                    <div>
                      <dt className="label">Why</dt>
                      <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-fg-2">{t.why}</dd>
                    </div>
                    <div>
                      <dt className="label">Cost</dt>
                      <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-fg-2">{t.cost}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="evidence" index="04" name="Benchmarks & impact">
          <h2 className="h2 text-fg">What you can check</h2>
          <p className="prose-col mt-6 text-fg-2">
            {p.repoPrivate
              ? "Every figure names the file it comes from. The repository is private client code; a walkthrough is available on request."
              : "Every figure here points to the file it comes from. Nothing is estimated."}
          </p>

          <dl className="mt-12 grid grid-cols-1 gap-px border border-rule bg-rule md:grid-cols-2">
            {[...p.benchmarks, ...p.evidence].map((e) => (
              <div key={e.label} className="flex flex-col gap-2 bg-bg p-5">
                <dt className="label">{e.label}</dt>
                <dd className="tnum text-[0.9375rem] font-medium text-fg">{e.value}</dd>
                <dd className="meta">
                  {p.repoPrivate ? (
                    e.source
                  ) : (
                    <a href={`${p.repo}/tree/HEAD/${e.source.replace(/\*.*$/, "")}`} target="_blank" rel="noopener noreferrer" className="transition-colors duration-150 ease-snap hover:text-fg">
                      {e.source} ↗
                    </a>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="label mt-14">Production status</h3>
          <ul className="mt-4 border-t border-rule">
            {p.impact.map((line) => (
              <li key={line} className="grid grid-cols-[1.25rem_1fr] border-b border-rule py-4 text-[0.9375rem] leading-relaxed text-fg-2">
                <span aria-hidden className="text-fg-3">
                  –
                </span>
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-12 flex flex-wrap gap-3">
            {!p.repoPrivate && (
              <a href={p.repo} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                View repository ↗
              </a>
            )}
            {p.live && (
              <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn">
                Open live site ↗
              </a>
            )}
          </div>
        </Section>

        <nav aria-label="Next case study" className="rule-t">
          <div className="mx-auto max-w-frame border-x border-rule">
            <Link href={`/work/${next.slug}`} className="row-link grid grid-cols-1 gap-2 px-6 py-12 lg:grid-cols-12 lg:px-0">
              <span className="label lg:col-span-3 lg:px-8">Next · {next.number}</span>
              <span className="flex items-baseline justify-between gap-6 lg:col-span-9 lg:px-12">
                <span className="h2 text-fg">{next.title}</span>
                <span aria-hidden className="row-arrow font-mono text-fg-3">
                  →
                </span>
              </span>
            </Link>
          </div>
        </nav>
      </main>
      <Footer />
    </>
  )
}
