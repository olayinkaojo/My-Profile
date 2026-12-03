"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { PRESETS, SEED, clone, trace, type Tone } from "@/lib/risk-engine"

const PICK = ["stolen", "takeover", "travel", "poison"]
const presets = PRESETS.filter((p) => PICK.includes(p.id))

interface Row {
  id: number
  stage: string
  msg: string
  tone: Tone
}

const toneClass: Record<Tone, string> = {
  plain: "text-fg-2",
  dim: "text-fg-3",
  signal: "text-signal",
  allow: "text-fg font-semibold",
  review: "text-signal font-semibold",
  block: "bg-signal px-1 font-semibold text-signal-ink",
}

/** Homepage teaser for the SecurePay rules engine: same engine, condensed output. */
export default function MiniSimulator() {
  const [rows, setRows] = useState<Row[]>([])
  const [running, setRunning] = useState(false)
  const state = useRef(clone(SEED))
  const flagged = useRef(0)
  const seq = useRef(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [rows])

  function play(id: string) {
    const preset = presets.find((p) => p.id === id)
    if (!preset || running) return
    setRunning(true)
    const out: Row[] = []
    for (const t of preset.txns) {
      const r = trace(t, state.current, flagged.current)
      state.current = r.next
      flagged.current = r.flagged
      for (const l of r.lines) {
        // Keep the story: the request, the rules that fired, the verdict, where it was written
        if (l.stage === "request") out.push({ id: seq.current++, stage: "→", msg: `${t.user}  ${t.ip}  ${t.device}  ${t.amount.toFixed(2)}`, tone: "plain" })
        else if (l.stage === "rule" && l.tone === "signal") out.push({ id: seq.current++, stage: "rule", msg: l.msg.replace(/\s{2,}/g, "  "), tone: "signal" })
        else if (l.stage === "decision") out.push({ id: seq.current++, stage: "=", msg: l.msg, tone: l.tone })
        else if (l.stage === "persist" && t === preset.txns[preset.txns.length - 1]) out.push({ id: seq.current++, stage: "db", msg: l.msg, tone: "dim" })
      }
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    out.forEach((r, i) => timers.current.push(setTimeout(() => setRows((prev) => [...prev, r].slice(-40)), reduce ? 0 : i * 60)))
    timers.current.push(setTimeout(() => setRunning(false), reduce ? 0 : out.length * 60))
  }

  return (
    <div className="border border-rule">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-3">
        <p className="label">Try it · SecurePay rules engine</p>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={running}
              title={p.note}
              onClick={() => play(p.id)}
              className="border border-rule px-2 py-1 font-mono text-xs text-fg-2 transition-colors duration-150 ease-snap hover:border-fg-2 hover:text-fg disabled:opacity-50"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div ref={box} className="h-44 overflow-y-auto bg-surface px-4 py-3 font-mono text-[0.75rem] leading-[1.75]" aria-live="polite" aria-label="Rules engine output">
        {rows.length === 0 ? (
          <p className="text-fg-3">
            Send a suspicious payment. The real Go rules, ported to run in your browser, decide whether it gets through.
            <span className="cursor ml-1" aria-hidden />
          </p>
        ) : (
          rows.map((r) => (
            <div key={r.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)]">
              <span className="text-fg-3">{r.stage}</span>
              <span className={`whitespace-pre-wrap break-all ${toneClass[r.tone]} ${r.tone === "block" ? "w-fit" : ""}`}>{r.msg}</span>
            </div>
          ))
        )}
      </div>
      <div className="flex items-center justify-between border-t border-rule px-4 py-2.5">
        <span className="meta">Only allowed payments update a user&apos;s baseline.</span>
        <Link href="/work/securepay-verify#simulator" className="meta transition-colors duration-150 ease-snap hover:text-fg">
          full simulator →
        </Link>
      </div>
    </div>
  )
}
