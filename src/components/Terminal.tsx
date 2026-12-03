"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { experiences, meta, projects } from "@/lib/data"
import { useTheme } from "@/lib/theme"

type Line =
  | { t: "cmd"; text: string }
  | { t: "out" | "dim" | "signal" | "err"; text: string }
  | { t: "link"; text: string; href: string; prefix?: string }

type Post = { slug: string; title: string }

const PROMPT = "~ $"
const MAX_LINES = 400

const COMMANDS: [string, string][] = [
  ["whoami", "who runs this machine"],
  ["ls -la projects/", "featured work, synced from GitHub"],
  ["cat <project>.md", "read a project summary"],
  ["open <project>", "go to the full case study"],
  ["audit --self", "fetch this site's live security headers"],
  ["history --career", "career timeline"],
  ["download cv", "save cv.pdf"],
  ["contact", "email and profiles"],
  ["ls writing/", "published writing"],
  ["clear", "clear the screen (or ctrl+l)"],
]

const AUDITED = [
  "content-security-policy",
  "strict-transport-security",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "cross-origin-opener-policy",
]

const pad = (s: string, n: number) => (s.length >= n ? s + " " : s + " ".repeat(n - s.length))
const trunc = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s)

function findProject(arg: string) {
  const key = arg.replace(/^projects\//, "").replace(/\/$/, "").replace(/\.md$/, "").toLowerCase()
  return projects.find((p) => p.slug === key || p.title.toLowerCase() === key)
}

const contactLines = (): Line[] => [
  { t: "link", text: meta.email, href: `mailto:${meta.email}`, prefix: "email     " },
  { t: "link", text: meta.linkedin.replace("https://", ""), href: meta.linkedin, prefix: "linkedin  " },
  { t: "link", text: meta.github.replace("https://", ""), href: meta.github, prefix: "github    " },
]

export const INITIAL_LINES: Line[] = [
  { t: "cmd", text: "whoami" },
  { t: "out", text: `${meta.name.toLowerCase()} — ${meta.role.toLowerCase()}` },
  { t: "dim", text: "type 'help' to list commands · tab completes · ↑↓ history" },
]

export default function Terminal({ posts }: { posts: Post[] }) {
  const router = useRouter()
  const { toggle } = useTheme()
  const [lines, setLines] = useState<Line[]>(INITIAL_LINES)
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [ready, setReady] = useState(false)
  const history = useRef<string[]>([])
  const histIdx = useRef(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => setReady(true), [])

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const print = (...out: Line[]) => setLines((prev) => [...prev, ...out].slice(-MAX_LINES))

  const files = () => [
    ...projects.map((p) => `${p.slug}.md`),
    ...posts.map((p) => `writing/${p.slug}.md`),
    "README.md",
    "contact.txt",
    "cv.pdf",
  ]

  async function audit() {
    setBusy(true)
    const url = `${window.location.origin}/`
    const t0 = performance.now()
    try {
      const res = await fetch(url, { method: "HEAD", cache: "no-store", redirect: "follow" })
      const ms = Math.round(performance.now() - t0)
      const out: Line[] = [{ t: "dim", text: `HEAD ${url} → ${res.status} (${ms} ms)` }]
      let present = 0
      for (const h of AUDITED) {
        const v = res.headers.get(h)
        if (v) present++
        const shown = v ? trunc(v.replace(/'nonce-[^']+'/g, "'nonce-…'"), 56) : "missing"
        out.push({ t: v ? "out" : "err", text: `  ${v ? "✓" : "✗"} ${pad(h, 28)}${shown}` })
      }
      const powered = res.headers.get("x-powered-by")
      out.push({
        t: powered ? "err" : "dim",
        text: `  ${powered ? "✗" : "·"} ${pad("x-powered-by", 28)}${powered ?? "absent"}`,
      })
      out.push({
        t: present === AUDITED.length ? "signal" : "err",
        text: `${present}/${AUDITED.length} security headers present`,
      })
      print(...out)
    } catch {
      print({ t: "err", text: "audit: request failed — are you offline?" })
    } finally {
      setBusy(false)
    }
  }

  function run(raw: string) {
    const cmd = raw.trim()
    print({ t: "cmd", text: cmd })
    if (!cmd) return
    history.current = [cmd, ...history.current.filter((h) => h !== cmd)].slice(0, 50)
    histIdx.current = -1

    const [name, ...rest] = cmd.split(/\s+/)
    const args = rest.join(" ")

    switch (name) {
      case "help":
      case "man":
        print(
          { t: "dim", text: "commands:" },
          ...COMMANDS.map(([c, d]) => ({ t: "out" as const, text: `  ${pad(c, 20)}${d}` }))
        )
        return

      case "whoami":
        print(
          { t: "out", text: `${meta.name.toLowerCase()} — ${meta.role.toLowerCase()}` },
          { t: "dim", text: `${meta.location.toLowerCase()} · ${meta.timezone} · ${meta.focus}` }
        )
        return

      case "pwd":
        print({ t: "out", text: `/home/${meta.githubHandle}` })
        return

      case "ls": {
        const long = rest.some((a) => a.startsWith("-") && a.includes("l"))
        const target = rest.find((a) => !a.startsWith("-")) ?? ""
        if (target.startsWith("projects")) {
          if (!long) {
            print({ t: "out", text: projects.map((p) => `${p.slug}/`).join("  ") })
            return
          }
          const sorted = [...projects].sort((a, b) => a.slug.localeCompare(b.slug))
          print(
            { t: "dim", text: `total ${projects.length}` },
            ...sorted.map((p) => ({
              t: "out" as const,
              text: `drwxr-xr-x  ${meta.githubHandle}  ${p.updated}  ${pad(p.slug + "/", 20)}${pad(p.language.toLowerCase(), 12)}${p.status}`,
            })),
            { t: "dim", text: "cat <name>.md for a summary · open <name> for the case study" }
          )
          return
        }
        if (target.startsWith("writing")) {
          print(...posts.map((p) => ({ t: "out" as const, text: `${p.slug}.md` })))
          return
        }
        if (target && target !== "." && target !== "~") {
          print({ t: "err", text: `ls: ${target}: No such file or directory` })
          return
        }
        print({
          t: "out",
          text: long
            ? "drwxr-xr-x  projects/\ndrwxr-xr-x  writing/\n-rw-r--r--  README.md\n-rw-r--r--  contact.txt\n-rw-r--r--  cv.pdf"
            : "projects/  writing/  README.md  contact.txt  cv.pdf",
        })
        return
      }

      case "cat": {
        if (!args) return print({ t: "err", text: "usage: cat <file> — try: cat securepay-verify.md" })
        if (args === "README.md") {
          print({ t: "out", text: meta.bio })
          return
        }
        if (args === "contact.txt") return print(...contactLines())
        if (args === "cv.pdf") return print({ t: "err", text: "cat: cv.pdf: binary file — try: download cv" })
        if (args.startsWith("writing/")) {
          const post = posts.find((p) => `writing/${p.slug}.md` === args || `writing/${p.slug}` === args)
          if (!post) return print({ t: "err", text: `cat: ${args}: No such file or directory` })
          print({ t: "signal", text: `# ${post.title}` }, { t: "link", text: `/writing/${post.slug}`, href: `/writing/${post.slug}`, prefix: "read  " })
          return
        }
        const p = findProject(args)
        if (!p) return print({ t: "err", text: `cat: ${args}: No such file or directory` })
        print(
          { t: "signal", text: `# ${p.title}  [${p.language.toLowerCase()} · ${p.status}]` },
          { t: "out", text: p.summary },
          { t: "dim", text: `stack  ${p.stack.join(" · ")}` },
          p.repoPrivate
            ? { t: "dim", text: "repo   private · client work" }
            : { t: "link", text: p.repo.replace("https://", ""), href: p.repo, prefix: "repo   " },
          { t: "link", text: `/work/${p.slug}`, href: `/work/${p.slug}`, prefix: "case   " }
        )
        return
      }

      case "open": {
        const p = findProject(args)
        if (!p) return print({ t: "err", text: `open: ${args || "<project>"}: not found — try: ls projects/` })
        print({ t: "dim", text: `opening /work/${p.slug} …` })
        router.push(`/work/${p.slug}`)
        return
      }

      case "audit":
        if (args !== "--self") return print({ t: "err", text: "usage: audit --self" })
        void audit()
        return

      case "history":
        if (args === "--career") {
          print(
            ...experiences.flatMap((e) => [
              { t: "out" as const, text: `${pad(e.period.replace(/\s/g, ""), 11)}${e.role} · ${e.company}` },
              ...(e.highlight ? [{ t: "dim" as const, text: `${" ".repeat(11)}${e.highlight}` }] : []),
            ])
          )
          return
        }
        print(
          ...[...history.current].reverse().map((h, i) => ({ t: "out" as const, text: `${String(i + 1).padStart(5)}  ${h}` }))
        )
        return

      case "download":
      case "cv":
        if (name === "download" && args !== "cv" && args !== "cv.pdf")
          return print({ t: "err", text: "usage: download cv" })
        {
          const a = document.createElement("a")
          a.href = meta.cv
          a.download = "olayinka-ojo-cv.pdf"
          a.click()
          print({ t: "out", text: "saved olayinka-ojo-cv.pdf" })
        }
        return

      case "contact":
        print(...contactLines())
        return

      case "date":
        print({
          t: "out",
          text: new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "long", timeZone: "Africa/Lagos" }).format(new Date()),
        })
        return

      case "echo":
        print({ t: "out", text: args })
        return

      case "theme":
        toggle()
        print({ t: "dim", text: "theme toggled" })
        return

      case "clear":
        setLines([])
        return

      case "sudo":
        print({ t: "err", text: `${meta.githubHandle} is not in the sudoers file. This incident will be reported.` })
        return

      case "exit":
      case "logout":
        print({ t: "dim", text: "logout: this shell stays open." })
        return

      default:
        print({ t: "err", text: `zsh: command not found: ${name}` })
    }
  }

  function complete() {
    const parts = input.split(/\s+/)
    const verbs = ["whoami", "ls", "cat", "open", "audit", "history", "download", "contact", "clear", "help", "theme", "date", "pwd"]
    let pool: string[]
    let stem: string
    if (parts.length <= 1) {
      pool = verbs
      stem = parts[0] ?? ""
    } else {
      const verb = parts[0]
      stem = parts[parts.length - 1]
      pool =
        verb === "open"
          ? projects.map((p) => p.slug)
          : verb === "ls"
            ? ["projects/", "writing/", "-la"]
            : verb === "audit"
              ? ["--self"]
              : verb === "history"
                ? ["--career"]
                : verb === "download"
                  ? ["cv"]
                  : files()
    }
    const hits = pool.filter((c) => c.startsWith(stem))
    if (hits.length === 1) {
      parts[parts.length - 1] = hits[0]
      setInput(parts.join(" ") + (hits[0].endsWith("/") ? "" : " "))
    } else if (hits.length > 1) {
      print({ t: "cmd", text: input }, { t: "dim", text: hits.join("  ") })
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      if (busy) return
      run(input)
      setInput("")
    } else if (e.key === "Tab") {
      e.preventDefault()
      complete()
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      const i = Math.min(histIdx.current + 1, history.current.length - 1)
      if (i >= 0) {
        histIdx.current = i
        setInput(history.current[i])
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      const i = histIdx.current - 1
      histIdx.current = Math.max(i, -1)
      setInput(i < 0 ? "" : history.current[i])
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    } else if (e.key === "c" && e.ctrlKey) {
      e.preventDefault()
      print({ t: "cmd", text: input + "^C" })
      setInput("")
    }
  }

  return (
    <div className="border border-rule bg-surface font-mono text-[0.8125rem] leading-6 transition-colors duration-150 ease-snap focus-within:border-rule-strong">
      <div className="flex items-center justify-between border-b border-rule px-4 py-2">
        <span className="text-fg-3">
          zsh — ~/{meta.githubHandle}
        </span>
        <span className="flex items-center gap-2 text-fg-3">
          {ready ? (
            <>
              <span className="dot" aria-hidden /> interactive
            </>
          ) : (
            "loading"
          )}
        </span>
      </div>

      <div
        ref={bodyRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        className="h-[22rem] overflow-y-auto px-4 py-3"
        onClick={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus()
        }}
      >
        {lines.map((l, i) => (
          <div key={i} className="whitespace-pre-wrap break-words">
            {l.t === "cmd" ? (
              <>
                <span className="text-fg-3">{PROMPT} </span>
                <span className="text-fg">{l.text}</span>
              </>
            ) : l.t === "link" ? (
              <>
                {l.prefix && <span className="text-fg-3">{l.prefix}</span>}
                {l.href.startsWith("/") ? (
                  <Link href={l.href} className="link">
                    {l.text}
                  </Link>
                ) : (
                  <a href={l.href} className="link" target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                    {l.text}
                  </a>
                )}
              </>
            ) : (
              <span
                className={
                  l.t === "err" ? "text-fg" : l.t === "signal" ? "text-signal" : l.t === "dim" ? "text-fg-3" : "text-fg-2"
                }
              >
                {l.t === "err" && <span className="text-signal">! </span>}
                {l.text}
              </span>
            )}
          </div>
        ))}

        <label className="flex items-center">
          <span className="sr-only">Terminal command</span>
          <span aria-hidden className="text-fg-3">
            {PROMPT}&nbsp;
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={!ready}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-fg caret-[var(--signal)] outline-none placeholder:text-fg-3 disabled:opacity-60"
            placeholder={ready ? "help" : ""}
          />
          {busy && <span className="text-fg-3">running…</span>}
        </label>
      </div>
    </div>
  )
}
