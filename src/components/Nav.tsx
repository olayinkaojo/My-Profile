"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { meta } from "@/lib/data"
import { useTheme } from "@/lib/theme"

/** One Writing entry — the old #writing anchor and /blog route are merged into /writing. */
const links = [
  { label: "About", href: "/#about", section: "about" },
  { label: "Work", href: "/#work", section: "work" },
  { label: "Experience", href: "/#experience", section: "experience" },
  { label: "Writing", href: "/writing", section: "writing" },
  { label: "Contact", href: "/#contact", section: "contact" },
]

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const next = theme === "dark" ? "light" : "dark"
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`${theme} theme, switch to ${next}`}
      className="flex h-8 items-center gap-1.5 border border-rule px-2 font-mono text-xs text-fg-3 transition-colors duration-150 ease-snap hover:border-rule-strong hover:text-fg"
    >
      <span aria-hidden className="inline-block h-2.5 w-2.5 border border-current" style={{ background: theme === "dark" ? "transparent" : "currentColor" }} />
      {theme}
    </button>
  )
}

export default function Nav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("")

  useEffect(() => {
    if (pathname.startsWith("/writing")) return setActive("writing")
    if (pathname.startsWith("/work")) return setActive("work")
    if (pathname !== "/") return setActive("")

    const sections = links
      .map((l) => document.getElementById(l.section))
      .filter((el): el is HTMLElement => el !== null)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-35% 0px -60% 0px" }
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [pathname])

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-rule bg-bg">
      <nav aria-label="Primary" className="mx-auto flex h-[var(--nav-h)] max-w-frame items-center justify-between border-x border-rule px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 font-mono text-sm text-fg">
          <span className="font-semibold tracking-tight">{meta.name}</span>
          <span className="hidden text-fg-3 sm:inline">~/{meta.githubHandle}</span>
        </Link>

        <ul className="hidden items-center gap-7 md:flex">
          {links.map((l) => {
            const isActive = l.section === active
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative font-mono text-[0.8125rem] transition-colors duration-150 ease-snap ${
                    isActive ? "text-fg" : "text-fg-3 hover:text-fg"
                  }`}
                >
                  {isActive && <span aria-hidden className="absolute -left-3 top-1/2 h-1 w-1 -translate-y-1/2 bg-signal" />}
                  {l.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("cmdk:open"))}
            className="hidden h-8 items-center border border-rule px-2 font-mono text-xs text-fg-3 transition-colors duration-150 ease-snap hover:border-rule-strong hover:text-fg md:flex"
            aria-label="⌘K command palette"
          >
            ⌘K
          </button>
          <ThemeToggle />
          <button
            type="button"
            className="flex h-8 items-center border border-rule px-2 font-mono text-xs text-fg-2 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? "close" : "menu"}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-nav" className="border-t border-rule md:hidden">
          <ul className="mx-auto max-w-frame">
            {links.map((l) => (
              <li key={l.href} className="border-b border-rule last:border-b-0">
                <Link href={l.href} onClick={() => setOpen(false)} className="block px-6 py-4 font-mono text-sm text-fg-2">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
