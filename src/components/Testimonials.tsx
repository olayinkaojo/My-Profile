import Section, { KV } from "@/components/Section"
import { endorsements, meta, verifiedEndorsements } from "@/lib/data"

/**
 * Peer endorsements. An entry counts as verified only when it has both a
 * named reviewer and a LinkedIn link a reader can check. Anything else is
 * shown honestly as "name withheld" with no verification mark.
 */
export default function Testimonials({ index = "04" }: { index?: string }) {
  const verified = verifiedEndorsements.length
  if (verified === 0) return null

  return (
    <Section
      id="endorsements"
      index={index}
      name="Endorsements"
      meta={
        <>
          <KV k="total">{endorsements.length}</KV>
          <KV k="verified">
            <span className="tnum">
              {verified}/{endorsements.length}
            </span>
          </KV>
        </>
      }
    >
      <h2 className="h2 text-fg">From people I&apos;ve worked with.</h2>

      <ul className="mt-14 grid grid-cols-1 gap-px border border-rule bg-rule md:grid-cols-3">
        {endorsements.map((e) => {
          const isVerified = Boolean(e.name && e.linkedin)
          return (
            <li key={e.quote.slice(0, 24)} className="flex flex-col justify-between gap-8 bg-bg p-6 lg:p-8">
              <blockquote className="text-[0.9375rem] leading-relaxed text-fg-2">
                <p>&ldquo;{e.quote}&rdquo;</p>
              </blockquote>

              <footer className="border-t border-rule pt-5">
                <p className="text-sm font-medium text-fg">{e.name ?? "Name withheld"}</p>
                <p className="meta mt-1">
                  {e.title} · {e.company}
                </p>
                {e.relationship && <p className="meta mt-1">{e.relationship}</p>}
                <p className="meta mt-4">
                  {isVerified ? (
                    <a href={e.linkedin!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-fg-2 transition-colors duration-150 ease-snap hover:text-fg">
                      <span className="dot" aria-hidden /> verify on LinkedIn ↗
                    </a>
                  ) : (
                    <span>unverified · reference on request</span>
                  )}
                </p>
              </footer>
            </li>
          )
        })}
      </ul>

      <p className="meta mt-6">
        Full recommendations on{" "}
        <a href={meta.linkedin} target="_blank" rel="noopener noreferrer" className="link">
          LinkedIn ↗
        </a>
      </p>
    </Section>
  )
}
