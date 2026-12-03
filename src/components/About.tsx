import CountUp from "@/components/CountUp"
import Section, { KV } from "@/components/Section"
import { meta, stats } from "@/lib/data"

export default function About() {
  return (
    <Section
      id="about"
      index="01"
      name="About"
      meta={
        <>
          <KV k="edu">B.Sc. IT, NOUN</KV>
          <KV k="cert">ISC2 CC</KV>
        </>
      }
    >
      <h2 className="h2 max-w-[26ch] text-fg">I write software, build AI systems, and break both before anyone else does.</h2>
      <p className="prose-col mt-8 text-lg leading-relaxed text-fg-2">{meta.bio}</p>

      <dl className="mt-16 grid grid-cols-2 gap-px border border-rule bg-rule md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-3 bg-bg p-6">
            <dt className="order-2 font-mono text-xs leading-snug text-fg-3">{s.label}</dt>
            <dd className="order-1">
              <CountUp value={s.value} className="tnum text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-none tracking-[-0.03em] text-fg" />
            </dd>
          </div>
        ))}
      </dl>
      <p className="meta mt-4">{meta.education}</p>
    </Section>
  )
}
