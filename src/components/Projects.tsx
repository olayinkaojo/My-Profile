import Link from "next/link"
import Section, { KV } from "@/components/Section"
import Disciplines from "@/components/Disciplines"
import MiniSimulator from "@/components/MiniSimulator"
import { meta, projects, projectsSyncedAt } from "@/lib/data"

export default function Projects() {
  return (
    <Section
      id="work"
      index="02"
      name="Work"
      meta={
        <>
          <KV k="count">{projects.length} case studies</KV>
          <KV k="source">github/{meta.githubHandle}</KV>
          <KV k="synced">
            <span className="tnum">{projectsSyncedAt}</span>
          </KV>
        </>
      }
    >
      <h2 className="h2 max-w-[24ch] text-fg">Selected work, with the trade-offs left in.</h2>
      <p className="prose-col mt-6 text-fg-2">
        Each case study covers the threat model, the architecture as it exists in the repo, the decisions that cost something, and what can be
        checked in the source. The matrix shows which practices each one exercises: software, AI systems, security.
      </p>

      <ol className="mt-14 border-t border-rule">
        {projects.map((p) => (
          <li key={p.slug} className="border-b border-rule">
            <Link href={`/work/${p.slug}`} className="row-link group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-2 px-1 py-7 sm:grid-cols-[3rem_1fr_10rem_auto]">
              <span className="meta tnum">{p.number}</span>
              <span className="min-w-0">
                <span className="h3 block text-fg">{p.title}</span>
                <span className="mt-2 block max-w-[60ch] text-[0.9375rem] leading-relaxed text-fg-2">{p.summary}</span>
              </span>
              <span className="hidden flex-col items-start gap-2 sm:flex">
                <Disciplines value={p.disciplines} />
                <span className="meta">
                  {p.language.toLowerCase()} · {p.status}
                </span>
              </span>
              <span aria-hidden className="row-arrow font-mono text-fg-3">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-14">
        <MiniSimulator />
      </div>
    </Section>
  )
}
