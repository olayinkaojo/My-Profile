import type { Discipline } from "@/types"

const ORDER: [Discipline, string, string][] = [
  ["software", "SW", "Software engineering"],
  ["ai", "AI", "AI systems"],
  ["security", "SEC", "Security"],
]

/** Three-cell matrix: which practices a piece of work exercises. Lit = inverse. */
export default function Disciplines({ value }: { value: Discipline[] }) {
  const on = new Set(value)
  return (
    <span
      className="inline-flex shrink-0 font-mono text-[0.6875rem] leading-none"
      aria-label={ORDER.filter(([d]) => on.has(d)).map(([, , full]) => full).join(", ")}
      role="img"
    >
      {ORDER.map(([d, short, full]) => (
        <span
          key={d}
          title={full}
          className={`-ml-px border px-1.5 py-1 first:ml-0 ${on.has(d) ? "border-fg bg-fg text-bg" : "border-rule text-fg-3"}`}
        >
          {short}
        </span>
      ))}
    </span>
  )
}
