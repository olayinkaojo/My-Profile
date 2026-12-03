import Section, { KV } from "@/components/Section"
import { experiences } from "@/lib/data"

export default function Experience() {
  return (
    <Section
      id="experience"
      index="03"
      name="Experience"
      meta={
        <>
          <KV k="span">
            <span className="tnum">2022 — present</span>
          </KV>
          <KV k="roles">{experiences.length} entries</KV>
        </>
      }
    >
      <h2 className="h2 text-fg">Where I&apos;ve done the work.</h2>

      <ol className="mt-14 border-t border-rule">
        {experiences.map((e) => (
          <li key={e.role + e.period} className="grid grid-cols-1 gap-4 border-b border-rule py-10 md:grid-cols-[11rem_1fr] md:gap-10">
            <div className="flex flex-col gap-1">
              <span className="meta tnum text-fg-2">{e.period}</span>
              {e.kind === "era" && <span className="label mt-1">Earlier era</span>}
            </div>

            <div className="min-w-0">
              <h3 className="h3 text-fg">{e.role}</h3>
              <p className="meta mt-1">{e.company}</p>

              {e.highlight && (
                <p className="mt-5 border-l border-signal pl-4 text-[0.9375rem] font-medium text-fg">{e.highlight}</p>
              )}

              {e.bullets.length > 0 ? (
                <ul className="mt-5 flex max-w-[68ch] flex-col gap-2.5">
                  {e.bullets.map((b) => (
                    <li key={b} className="grid grid-cols-[1.25rem_1fr] text-[0.9375rem] leading-relaxed text-fg-2">
                      <span aria-hidden className="text-fg-3">
                        –
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 max-w-[60ch] text-[0.9375rem] leading-relaxed text-fg-2">
                  Contract and freelance systems and security work that predates the roles above. Engagement history and references are
                  available on request.
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
