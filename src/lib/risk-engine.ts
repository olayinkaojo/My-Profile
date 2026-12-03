/* Shared by the case-study simulator and the homepage teaser. */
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

export function countryForIP(ip: string): { country: string; prefix: string } {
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

export function evaluate(i: Input) {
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

export interface Baseline {
  devices: string[]
  lastCountry: string
  sum: number
  n: number
}

export const SEED: Record<string, Baseline> = {
  "alice-001": { devices: ["dev-alice-macbook"], lastCountry: "US", sum: 51 * 5, n: 5 },
  "bob-002": { devices: ["dev-bob-android"], lastCountry: "NG", sum: 121 * 5, n: 5 },
  "carol-003": { devices: ["dev-carol-iphone"], lastCountry: "GB", sum: 302 * 5, n: 5 },
  "dan-004": { devices: ["dev-dan-thinkpad"], lastCountry: "DE", sum: 75 * 5, n: 5 },
  "eve-005": { devices: ["dev-eve-pixel"], lastCountry: "BR", sum: 202 * 5, n: 5 },
}

export const clone = (s: Record<string, Baseline>) =>
  Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { ...v, devices: [...v.devices] }]))

export interface Txn {
  user: string
  ip: string
  device: string
  amount: number
  apiKey: boolean
}

export const PRESETS: { id: string; label: string; note: string; txns: Txn[] }[] = [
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

export type Tone = "plain" | "dim" | "signal" | "allow" | "review" | "block"
export interface LogLine {
  id: number
  time: string
  stage: string
  msg: string
  tone: Tone
}

export const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  fractionalSecondDigits: 3,
  hourCycle: "h23",
  timeZone: "Africa/Lagos",
})

export const money = (n: number) => n.toFixed(2)
const pad = (s: string, n: number) => s.padEnd(n)

export function trace(t: Txn, state: Record<string, Baseline>, flaggedCount: number) {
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

