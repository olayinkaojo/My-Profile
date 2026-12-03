"use client"

import { useEffect, useRef, useState } from "react"
import { SEED, PRESETS, clock, clone, money, trace, type LogLine, type Tone, type Txn } from "@/lib/risk-engine"


const toneClass: Record<Tone, string> = {
  plain: "text-fg",
  dim: "text-fg-3",
  signal: "text-signal",
  allow: "text-fg",
  review: "text-signal",
  block: "bg-signal px-1 text-signal-ink",
}

const field = "h-9 w-full border border-rule bg-bg px-2 font-mono text-[0.8125rem] text-fg outline-none focus:border-fg-2"

export default function RiskSimulator() {
  const [baselines, setBaselines] = useState(() => clone(SEED))
  const [flagged, setFlagged] = useState(0)
  const [lines, setLines] = useState<LogLine[]>([])
  const [running, setRunning] = useState(false)
  const [focusUser, setFocusUser] = useState("alice-001")
  const [last, setLast] = useState("")
  const [custom, setCustom] = useState<Txn>({ user: "eve-005", ip: "102.89.4.10", device: "dev-eve-pixel", amount: 900, apiKey: true })
  const seq = useRef(0)
  const logRef = useRef<HTMLDivElement>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function play(txns: Txn[]) {
    if (running) return
    setRunning(true)
    setFocusUser(txns[0].user)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const step = reduce ? 0 : 45

    // Compute the full trace synchronously, then stream it out.
    let state = baselines
    let f = flagged
    const all: Omit<LogLine, "id" | "time">[] = []
    const summaries: string[] = []
    for (const t of txns) {
      const r = trace(t, state, f)
      state = r.next
      f = r.flagged
      all.push(...r.lines)
      const d = r.lines.find((l) => l.stage === "decision" || (l.stage === "auth" && l.msg.startsWith("401")))
      summaries.push(d ? d.msg : "")
    }

    all.forEach((l, i) => {
      timers.current.push(
        setTimeout(() => {
          setLines((prev) => [...prev, { ...l, id: seq.current++, time: clock.format(new Date()) }].slice(-300))
        }, i * step)
      )
    })
    timers.current.push(
      setTimeout(() => {
        setBaselines(state)
        setFlagged(f)
        setLast(summaries.join(" · "))
        setRunning(false)
      }, all.length * step + 10)
    )
  }

  function reset() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setBaselines(clone(SEED))
    setFlagged(0)
    setLines([])
    setLast("")
    setRunning(false)
  }

  const b = baselines[focusUser]

  return (
    <div className="border border-rule">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
        <span className="meta">securepay-verify · rules engine · in-browser port</span>
        <button type="button" onClick={reset} className="meta transition-colors duration-150 ease-snap hover:text-fg">
          reset state
        </button>
      </div>

      <div className="border-b border-rule p-4">
        <p className="label mb-3">Payloads</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={running}
              onClick={() => play(p.txns)}
              title={p.note}
              className="border border-rule px-2.5 py-1.5 font-mono text-xs text-fg-2 transition-colors duration-150 ease-snap hover:border-fg-2 hover:text-fg disabled:opacity-50"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_15rem]">
        <div
          ref={logRef}
          className="h-[24rem] overflow-auto bg-surface px-4 py-3 font-mono text-[0.75rem] leading-[1.7] xl:border-r xl:border-rule"
          aria-label="Rule engine log"
          tabIndex={0}
        >
          {lines.length === 0 ? (
            <p className="text-fg-3">
              Pick a payload. Each one runs through auth, GeoIP, baseline lookup and the three rules, the same as the Go service.
              <span className="cursor ml-1" aria-hidden />
            </p>
          ) : (
            lines.map((l) => (
              <div key={l.id} className="grid grid-cols-[6.5rem_5.5rem_minmax(0,1fr)]">
                <span className="tnum text-fg-3">{l.time}</span>
                <span className="text-fg-3">{l.stage}</span>
                <span className={`whitespace-pre-wrap break-all ${l.stage === "decision" ? "" : toneClass[l.tone]}`}>
                  {l.stage === "decision" ? (
                    <>
                      <span className="text-fg-2">{l.msg.split("  ")[0]}  </span>
                      <span className={`font-semibold ${toneClass[l.tone]}`}>{l.msg.split("  ")[1]}</span>
                    </>
                  ) : (
                    l.msg
                  )}
                </span>
              </div>
            ))
          )}
          {running && <span className="cursor" aria-hidden />}
        </div>

        <aside className="flex flex-col gap-4 border-t border-rule p-4 font-mono text-[0.75rem] xl:border-t-0">
          <div>
            <label className="label mb-2 block" htmlFor="sim-user">
              Baseline
            </label>
            <select id="sim-user" value={focusUser} onChange={(e) => setFocusUser(e.target.value)} className={field}>
              {Object.keys(SEED).map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
          <dl className="flex flex-col gap-2 leading-5">
            <div>
              <dt className="text-fg-3">devices</dt>
              {b.devices.map((d) => (
                <dd key={d} className={SEED[focusUser].devices.includes(d) ? "text-fg-2" : "text-signal"}>
                  {d}
                </dd>
              ))}
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-3">last country</dt>
              <dd className="text-fg-2">{b.lastCountry || "-"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-3">avg amount</dt>
              <dd className="tnum text-fg-2">{money(b.sum / b.n)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-3">txns</dt>
              <dd className="tnum text-fg-2">{b.n}</dd>
            </div>
            <div className="flex justify-between border-t border-rule pt-2">
              <dt className="text-fg-3">flagged rows</dt>
              <dd className="tnum text-fg">{flagged}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <details className="group border-t border-rule">
        <summary className="label cursor-pointer list-none px-4 py-3 transition-colors duration-150 ease-snap hover:text-fg">
          <span className="inline-block w-4 group-open:hidden">+</span>
          <span className="hidden w-4 group-open:inline-block">−</span>
          Custom transaction
        </summary>
        <form
          className="grid grid-cols-2 gap-3 px-4 pb-4 md:grid-cols-[1fr_1fr_1fr_7rem_auto]"
          onSubmit={(e) => {
            e.preventDefault()
            if (custom.amount > 0) play([custom])
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="meta">user_id</span>
            <select value={custom.user} onChange={(e) => setCustom({ ...custom, user: e.target.value })} className={field}>
              {Object.keys(SEED).map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="meta">ip_address</span>
            <input value={custom.ip} onChange={(e) => setCustom({ ...custom, ip: e.target.value.trim() })} pattern="[0-9.]{7,15}" required className={field} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="meta">device_fingerprint</span>
            <input value={custom.device} onChange={(e) => setCustom({ ...custom, device: e.target.value.trim() })} maxLength={64} required className={field} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="meta">amount</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={custom.amount}
              onChange={(e) => setCustom({ ...custom, amount: Number(e.target.value) })}
              required
              className={`${field} tnum`}
            />
          </label>
          <div className="col-span-2 flex items-end gap-3 md:col-span-1">
            <label className="meta flex h-9 items-center gap-2">
              <input type="checkbox" checked={custom.apiKey} onChange={(e) => setCustom({ ...custom, apiKey: e.target.checked })} className="accent-[var(--signal)]" />
              key
            </label>
            <button type="submit" disabled={running} className="btn h-9 disabled:opacity-50">
              send
            </button>
          </div>
          <p className="meta col-span-2 md:col-span-5">
            GeoIP stub ranges: 8. / 4.2. / 64.233 → US · 102. / 105.112 → NG · 81.2. / 25. → GB · 78.46. / 88.198. → DE · 177. / 189. → BR
          </p>
        </form>
      </details>

      <p className="sr-only" aria-live="polite">
        {last}
      </p>
    </div>
  )
}
