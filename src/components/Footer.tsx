import Link from "next/link"
import LagosClock from "@/components/LagosClock"
import { meta } from "@/lib/data"

const columns = [
  {
    title: "Index",
    links: [
      { label: "About", href: "/#about" },
      { label: "Work", href: "/#work" },
      { label: "Experience", href: "/#experience" },
      { label: "Writing", href: "/writing" },
      { label: "Contact", href: "/#contact" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "GitHub", href: meta.github },
      { label: "LinkedIn", href: meta.linkedin },
      { label: "X / Twitter", href: meta.twitter },
      { label: "RSS", href: "/writing/feed.xml" },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="rule-t">
      <div className="mx-auto grid max-w-frame grid-cols-1 border-x border-rule lg:grid-cols-12">
        <div className="flex flex-col gap-4 border-rule px-6 py-12 lg:col-span-3 lg:border-r lg:px-8">
          <p className="font-mono text-sm text-fg">{meta.name}</p>
          <p className="flex items-center gap-2">
            <span className="dot" aria-hidden />
            <LagosClock />
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 px-6 py-12 sm:grid-cols-3 lg:col-span-9 lg:px-12">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-2">
              <p className="label mb-2">{col.title}</p>
              {col.links.map((l) =>
                l.href.startsWith("http") ? (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="w-fit font-mono text-[0.8125rem] text-fg-2 transition-colors duration-150 ease-snap hover:text-fg">
                    {l.label} ↗
                  </a>
                ) : (
                  <Link key={l.label} href={l.href} className="w-fit font-mono text-[0.8125rem] text-fg-2 transition-colors duration-150 ease-snap hover:text-fg">
                    {l.label}
                  </Link>
                )
              )}
            </nav>
          ))}
          <div className="col-span-2 flex flex-col gap-2 sm:col-span-1">
            <p className="label mb-2">Colophon</p>
            <p className="font-mono text-[0.8125rem] leading-6 text-fg-2">
              Next.js · TypeScript · Tailwind. Geist Sans & Mono. Strict CSP with per-request nonces.
            </p>
            <p className="mt-2 font-mono text-[0.8125rem] text-fg-3">
              Press <kbd className="text-fg">⌘K</kbd> to navigate.
            </p>
          </div>
        </div>
      </div>
      <div className="rule-t">
        <div className="mx-auto flex max-w-frame items-center justify-between border-x border-rule px-6 py-4 lg:px-8">
          <p className="meta tnum">© {new Date().getFullYear()} {meta.name}</p>
          <a href="#main" className="meta transition-colors duration-150 ease-snap hover:text-fg">
            top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
