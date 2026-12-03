import Link from "next/link"
import RequestTrace, { type TraceServerData } from "@/components/RequestTrace"
import { KV } from "@/components/Section"
import { meta, projects } from "@/lib/data"

export default function Hero({ trace }: { trace: TraceServerData }) {
  return (
    <section aria-labelledby="hero-title" className="pt-[var(--nav-h)]">
      <div className="mx-auto grid max-w-frame grid-cols-1 border-x border-rule lg:grid-cols-12">
        <aside className="order-2 border-t border-rule px-6 py-8 lg:order-1 lg:col-span-3 lg:border-r lg:border-t-0 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-1.5">
            <KV k="status">
              <span className="inline-flex items-center gap-2 text-fg">
                <span className="dot" aria-hidden /> {meta.availability.toLowerCase()}
              </span>
            </KV>
            <KV k="mode">{meta.availabilityDetail.toLowerCase()}</KV>
            <KV k="base">
              {meta.location.toLowerCase()} · {meta.timezone}
            </KV>
            <KV k="focus">{meta.focus}</KV>
            <KV k="repos">
              <a href={meta.github} target="_blank" rel="noopener noreferrer" className="link">
                github/{meta.githubHandle}
              </a>
            </KV>
          </div>
        </aside>

        <div className="order-1 min-w-0 px-6 pb-12 pt-16 lg:order-2 lg:col-span-9 lg:px-12 lg:pb-24 lg:pt-24">
          <p className="label">{meta.role}</p>
          <h1 id="hero-title" className="display mt-6 text-fg">
            {meta.name}
          </h1>
          <p className="mt-8 max-w-[34ch] text-[clamp(1.25rem,2.2vw,1.625rem)] leading-snug tracking-[-0.015em] text-fg-2">
            {meta.tagline} Three-plus years shipping production software, now building backend and AI systems with security designed in from the threat model up.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/#work" className="btn btn-primary">
              View {projects.length} case studies →
            </Link>
            <a href={meta.cv} download className="btn">
              Download CV
            </a>
          </div>

          <div className="mt-16">
            <RequestTrace server={trace} />
          </div>
        </div>
      </div>
    </section>
  )
}
