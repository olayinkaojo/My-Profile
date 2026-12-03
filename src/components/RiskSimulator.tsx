"use client"

import { useEffect, useRef, useState } from "react"

/* ── Port of internal/rules/engine.go and geo.go (securepay-verify) ──────
   Same weights, thresholds, skip conditions and longest-prefix GeoIP stub.
   Runs entirely in the browser; nothing is sent anywhere. */

const SCORE_NEW_DEVICE = 30
const SCORE_LOCATION_MISMATCH = 40
const SCORE_UNUSUAL_AMOUNT = 25
const AMOUNT_MULTIPLIER = 3.0
const THRESHOLD_BLOCK = 70
const THRESHOLD_REVIEW = 40

const GEO_PREFIXES: Record<string, string> = {
  "8.": "US",
  "4.2.": "US",
  "64.233": "US",
  "102.": "NG",
  "105.112": "NG",
  "81.2.": "GB",
  "25.": "GB",
  "78.46.": "DE",
  "88.198.": "DE",
  "177.": "BR",
  "189.": "BR",
}

function countryForIP(ip: string): { country: string; prefix: string } {
  let best = ""
  let prefix = ""
  for (const [p, c] of Object.entries(GEO_PREFIXES)) {
    if (ip.startsWith(p) && p.length > prefix.length) {
      best = c
      prefix = p
    }
  }
  return { country: best, prefix }
}

type Recommendation = "allow" | "review" | "block"

interface Input {
  knownDevice: boolean
  ipCountry: string
  lastCountry: string
  amount: number
  avgAmount: number
  hasTxnHistory: boolean
}

function evaluate(i: Input) {
  let score = 0
  const flags: string[] = []
  if (!i.knownDevice) {
    score += SCORE_NEW_DEVICE
    flags.push("new_device")
  }
  if (i.ipCountry !== "" && i.lastCountry !== "" && i.ipCountry !== i.lastCountry) {
    score += SCORE_LOCATION_MISMATCH
    flags.push("location_mismatch")
  }
  if (i.hasTxnHistory && i.amount > AMOUNT_MULTIPLIER * i.avgAmount) {
    score += SCORE_UNUSUAL_AMOUNT
    flags.push("unusual_amount")
  }
  if (score > 100) score = 100
  const recommendation: Recommendation = score >= THRESHOLD_BLOCK ? "block" : score >= THRESHOLD_REVIEW ? "review" : "allow"
  return { score, flags, recommendation }
}

/* ── Seeded users (README "Seeded users"; averages are the README's approximations) ── */

interface Baseline {
  devices: string[]
  lastCountry: string
  sum: number
  n: number
}

const SEED: Record<string, Baseline> = {
  "alice-001": { devices: ["dev-alice-macbook"], lastCountry: "US", sum: 51 * 5, n: 5 },
  "bob-002": { devices: ["dev-bob-android"], lastCountry: "NG", sum: 121 * 5, n: 5 },
  "carol-003": { devices: ["dev-carol-iphone"], lastCountry: "GB", sum: 302 * 5, n: 5 },
  "dan-004": { devices: ["dev-dan-thinkpad"], lastCountry: "DE", sum: 75 * 5, n: 5 },
  "eve-005": { devices: ["dev-eve-pixel"], lastCountry: "BR", sum: 202 * 5, n: 5 },
}

const clone = (s: Record<string, Baseline>) =>
  Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { ...v, devices: [...v.devices] }]))

interface Txn {
  user: string
  ip: string
  device: string
  amount: number
  apiKey: boolean
}

const PRESETS: { id: string; label: string; note: string; txns: Txn[] }[] = [
  {
    id: "clean",
    label: "clean purchase",
    note: "known device, home country, normal amount",
    txns: [{ user: "alice-001", ip: "8.8.8.8", device: "dev-alice-macbook", amount: 55, apiKey: true }],
  },
  {
    id: "stolen",
    label: "stolen laptop",
    note: "new device + ~8× usual spend",
    txns: [{ user: "alice-001", ip: "8.8.8.8", device: "dev-stolen-laptop", amount: 400, apiKey: true }],
  },
  {
    id: "takeover",
    label: "account takeover",
    note: "new device, foreign IP, huge amount",
    txns: [{ user: "bob-002", ip: "177.99.1.1", device: "dev-unknown", amount: 5000, apiKey: true }],
  },
  {
    id: "travel",
    label: "travelling user",
    note: "known device, paying from abroad",
    txns: [{ user: "carol-003", ip: "8.8.4.4", device: "dev-carol-iphone", amount: 300, apiKey: true }],
  },
  {
    id: "poison",
    label: "baseline poisoning ×3",
    note: "retry a flagged payment until it looks normal",
    txns: Array.from({ length: 3 }, () => ({ user: "alice-001", ip: "8.8.8.8", device: "dev-stolen-laptop", amount: 400, apiKey: true })),
  },
  {
    id: "unknown-ip",
    label: "unresolvable IP ×2",
    note: "geo unknown → location rule skipped; allowed device joins baseline",
    txns: Array.from({ length: 2 }, () => ({ user: "dan-004", ip: "203.0.113.7", device: "dev-dan-phone", amount: 80, apiKey: true })),
  },
  {
    id: "nokey",
    label: "missing API key",
    note: "request without X-API-Key",
    txns: [{ user: "eve-005", ip: "177.1.2.3", device: "dev-eve-pixel", amount: 150, apiKey: false }],
  },
]

/* ── Log ─────────────────────────────────────────── */

type Tone = "plain" | "dim" | "signal" | "allow" | "review" | "block"
interface LogLine {
  id: number
  time: string
  stage: string
  msg: string
  tone: Tone
}

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  fractionalSecondDigits: 3,
  hourCycle: "h23",
  timeZone: "Africa/Lagos",
})

const money = (n: number) => n.toFixed(2)
const pad = (s: string, n: number) => s.padEnd(n)

function trace(t: Txn, state: Record<string, Baseline>, flaggedCount: number) {
  const out: Omit<LogLine, "id" | "time">[] = []
  out.push({
    stage: "request",
    msg: `POST /api/verify user=${t.user} ip=${t.ip} dev=${t.device} amt=${money(t.amount)}`,
    tone: "plain",
  })

  if (!t.apiKey) {
    out.push({ stage: "auth", msg: `401 {"error":"missing or invalid API key"}`, tone: "signal" })
    return { lines: out, next: state, flagged: flaggedCount }
  }
  out.push({ stage: "auth", msg: "X-API-Key ok", tone: "dim" })

  const b = state[t.user]
  const { country, prefix } = countryForIP(t.ip)
  out.push({
    stage: "geo",
    msg: country ? `${t.ip} → ${country}  (prefix "${prefix}")` : `${t.ip} → unknown  (no prefix match)`,
    tone: "dim",
  })

  const avg = b.n ? b.sum / b.n : 0
  out.push({
    stage: "baseline",
    msg: `devices=${b.devices.length} last_country=${b.lastCountry || "-"} avg=${money(avg)} n=${b.n}`,
    tone: "dim",
  })

  const knownDevice = b.devices.includes(t.device)
  const r = evaluate({
    knownDevice,
    ipCountry: country,
    lastCountry: b.lastCountry,
    amount: t.amount,
    avgAmount: avg,
    hasTxnHistory: b.n > 0,
  })

  const ruleLine = (flag: string, pts: number, fired: boolean, why: string) =>
    out.push({
      stage: "rule",
      msg: `${pad(flag, 18)} ${fired ? `+${pts}`.padStart(3) : "  0"}   ${why}`,
      tone: fired ? "signal" : "dim",
    })

  ruleLine("new_device", SCORE_NEW_DEVICE, !knownDevice, knownDevice ? "fingerprint in baseline" : "fingerprint never seen")
  if (!country || !b.lastCountry) ruleLine("location_mismatch", SCORE_LOCATION_MISMATCH, false, "skipped: no baseline to compare")
  else
    ruleLine(
      "location_mismatch",
      SCORE_LOCATION_MISMATCH,
      r.flags.includes("location_mismatch"),
      `${country} ${country === b.lastCountry ? "=" : "≠"} ${b.lastCountry}`
    )
  ruleLine(
    "unusual_amount",
    SCORE_UNUSUAL_AMOUNT,
    r.flags.includes("unusual_amount"),
    `${money(t.amount)} ${t.amount > AMOUNT_MULTIPLIER * avg ? ">" : "≤"} 3 × ${money(avg)}`
  )

  out.push({ stage: "decision", msg: `score=${r.score}  ${r.recommendation.toUpperCase()}`, tone: r.recommendation })

  const next = clone(state)
  let flagged = flaggedCount
  if (r.recommendation === "allow") {
    const nb = next[t.user]
    if (!nb.devices.includes(t.device)) nb.devices.push(t.device)
    if (country) nb.lastCountry = country
    nb.sum += t.amount
    nb.n += 1
    out.push({
      stage: "persist",
      msg: knownDevice ? "history += txn" : `history += txn, device ${t.device} joins baseline`,
      tone: "dim",
    })
  } else {
    flagged += 1
    out.push({ stage: "persist", msg: "flagged_transactions += row  (baseline unchanged)", tone: "dim" })
  }
  return { lines: out, next, flagged }
}

/* ── Component ─────────────────────────────────────── */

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
