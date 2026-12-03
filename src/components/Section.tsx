/**
 * The page grid: a 12-column frame with visible hairlines at its edges.
 * Left rail (3 cols) is a sticky index — section number, name, metadata.
 * Right rail (9 cols) holds the content.
 */
export default function Section({
  id,
  index,
  name,
  meta,
  children,
  className = "",
}: {
  id?: string
  index: string
  name: string
  meta?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={`rule-t ${className}`}>
      <div className="mx-auto grid max-w-frame grid-cols-1 border-x border-rule lg:grid-cols-12">
        <aside className="border-rule px-6 pt-12 lg:col-span-3 lg:border-r lg:px-8 lg:py-28">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
            <p className="label tnum">
              § {index}
            </p>
            <p id={id ? `${id}-title` : undefined} className="mt-2 font-mono text-sm text-fg">
              {name}
            </p>
            {meta && <div className="mt-6 hidden flex-col gap-1.5 lg:flex">{meta}</div>}
          </div>
        </aside>
        <div className="min-w-0 px-6 pb-20 pt-8 lg:col-span-9 lg:px-12 lg:py-28">{children}</div>
      </div>
    </section>
  )
}

/** Key/value line for rails and spec sheets, man-page style */
export function KV({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-3 font-mono text-[0.8125rem] leading-6">
      <span className="uppercase tracking-[0.08em] text-fg-3">{k}</span>
      <span className="min-w-0 break-words text-fg-2">{children}</span>
    </div>
  )
}
