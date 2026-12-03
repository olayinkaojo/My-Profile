import Section from "@/components/Section"
import { skillGroups } from "@/lib/data"

export default function Stack({ index = "05" }: { index?: string }) {
  return (
    <Section id="stack" index={index} name="Stack">
      <h2 className="h2 text-fg">Tools I reach for.</h2>
      <dl className="mt-14 border-t border-rule">
        {skillGroups.map((g) => (
          <div key={g.category} className="grid grid-cols-1 gap-2 border-b border-rule py-6 md:grid-cols-[11rem_1fr] md:gap-10">
            <dt className="label pt-0.5">{g.category}</dt>
            <dd className="flex min-w-0 flex-wrap font-mono text-[0.875rem] leading-7 text-fg-2">
              {g.skills.map((s, i) => (
                <span key={s} className="whitespace-nowrap">
                  {s}
                  {i < g.skills.length - 1 && <span className="px-2 text-fg-3">·</span>}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
