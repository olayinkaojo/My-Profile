"use client"

import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { meta, projects, verifiedEndorsements } from "@/lib/data"
import { useTheme } from "@/lib/theme"

type Group = "Navigate" | "Case studies" | "Writing" | "Actions" | "Elsewhere"
type Command = { id: string; label: string; hint: string; group: Group; run: () => void }

const GROUPS: Group[] = ["Navigate", "Case studies", "Writing", "Actions", "Elsewhere"]

export default function CommandPalette({ posts }: { posts: { slug: string; title: string }[] }) {
  const router = useRouter()
  const { toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  const close = useCallback(() => {
    setOpen(false)
    setQuery("")
    setSelected(0)
    restoreFocus.current?.focus?.()
  }, [])

  const show = useCallback(() => {
    restoreFocus.current = document.activeElement as HTMLElement | null
    setOpen(true)
  }, [])

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href)
    const ext = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer")
    return [
      ...(
        [
          ["about", "About"],
          ["work", "Work"],
          ["experience", "Experience"],
          ["shell", "Shell"],
          ...(verifiedEndorsements.length ? ([["endorsements", "Endorsements"]] as const) : []),
          ["stack", "Stack"],
          ["credentials", "Credentials"],
          ["contact", "Contact"],
        ] as const
      ).map(([id, label]) => ({ id, label, hint: `#${id}`, group: "Navigate" as const, run: go(`/#${id}`) })),
      { id: "writing", label: "Writing", hint: "/writing", group: "Navigate", run: go("/writing") },
      ...projects.map((p) => ({
        id: `work-${p.slug}`,
        label: p.title,
        hint: p.language.toLowerCase(),
        group: "Case studies" as const,
        run: go(`/work/${p.slug}`),
      })),
      ...posts.map((p) => ({ id: `post-${p.slug}`, label: p.title, hint: "post", group: "Writing" as const, run: go(`/writing/${p.slug}`) })),
      { id: "theme", label: "Toggle theme", hint: "dark / light", group: "Actions", run: toggle },
      {
        id: "cv",
        label: "Download CV",
        hint: "pdf",
        group: "Actions",
        run: () => {
          const a = document.createElement("a")
          a.href = meta.cv
          a.download = "olayinka-ojo-cv.pdf"
          a.click()
        },
      },
      { id: "copy", label: "Copy email address", hint: meta.email, group: "Actions", run: () => void navigator.clipboard?.writeText(meta.email) },
      { id: "github", label: "GitHub", hint: meta.githubHandle, group: "Elsewhere", run: ext(meta.github) },
      { id: "linkedin", label: "LinkedIn", hint: "profile", group: "Elsewhere", run: ext(meta.linkedin) },
      { id: "email", label: "Email", hint: meta.email, group: "Elsewhere", run: () => (window.location.href = `mailto:${meta.email}`) },
    ]
  }, [posts, router, toggle])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const hits = q ? commands.filter((c) => `${c.label} ${c.hint} ${c.group}`.toLowerCase().includes(q)) : commands
    // Order by group so the flat index matches the rendered order
    return GROUPS.flatMap((g) => hits.filter((c) => c.group === g))
  }, [commands, query])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        if (open) close()
        else show()
      }
    }
    const onOpen = () => show()
    window.addEventListener("keydown", onKey)
    window.addEventListener("cmdk:open", onOpen)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("cmdk:open", onOpen)
    }
  }, [open, close, show])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => setSelected(0), [query])

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${selected}"]`)?.scrollIntoView({ block: "nearest" })
  }, [selected])

  if (!open) return null

  const exec = (c: Command) => {
    close()
    c.run()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault()
      close()
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, filtered.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === "Enter" && filtered[selected]) {
      e.preventDefault()
      exec(filtered[selected])
    } else if (e.key === "Tab") {
      e.preventDefault() // keep focus inside the dialog
    }
  }

  let i = -1
  const activeId = filtered[selected] ? `cmd-${filtered[selected].id}` : undefined

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 pt-[14vh]" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-xl border border-rule-strong bg-bg [animation:enter_150ms_cubic-bezier(0.2,0,0,1)]"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-rule px-4">
          <span aria-hidden className="font-mono text-sm text-signal">
            &gt;
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, case study or post"
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={activeId}
            aria-label="Search commands"
            className="h-12 flex-1 bg-transparent font-mono text-sm text-fg outline-none placeholder:text-fg-3"
          />
          <kbd className="meta border border-rule px-1.5">esc</kbd>
        </div>

        <div ref={listRef} id="cmdk-list" role="listbox" className="max-h-[52vh] overflow-y-auto py-2">
          {filtered.length === 0 && <p className="meta px-4 py-6">No matches for “{query}”.</p>}
          {GROUPS.map((g) => {
            const items = filtered.filter((c) => c.group === g)
            if (!items.length) return null
            return (
              <div key={g} role="group" aria-label={g} className="pb-2">
                <p className="label px-4 py-1.5">{g}</p>
                {items.map((c) => {
                  i++
                  const idx = i
                  const active = idx === selected
                  return (
                    <div
                      key={c.id}
                      id={`cmd-${c.id}`}
                      role="option"
                      aria-selected={active}
                      data-i={idx}
                      onClick={() => exec(c)}
                      onMouseMove={() => setSelected(idx)}
                      className={`flex cursor-pointer items-center justify-between gap-4 border-l px-4 py-2 ${
                        active ? "border-signal bg-surface" : "border-transparent"
                      }`}
                    >
                      <span className={`truncate text-sm ${active ? "text-fg" : "text-fg-2"}`}>{c.label}</span>
                      <span className="meta shrink-0">{c.hint}</span>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>

        <div className="meta flex items-center gap-4 border-t border-rule px-4 py-2">
          <span>↑↓ move</span>
          <span>↵ open</span>
          <span className="ml-auto">⌘K</span>
        </div>
      </div>
    </div>
  )
}
