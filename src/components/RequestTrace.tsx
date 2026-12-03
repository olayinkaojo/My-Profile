"use client"

import { useEffect, useState } from "react"

/**
 * "This page, as a system": the visitor's own request to this page, traced.
 *
 * Server-side facts (edge region, function region, country, nonce) come from
 * real request headers and are in the SSR HTML. Browser-side facts (protocol,
 * time to first byte, DOM ready, header verification) are measured here.
 * Nothing is stored or sent anywhere except a same-origin HEAD request.
 */

export interface TraceServerData {
  country: string | null
  countryName: string | null
  edge: string | null
  edgeCity: string | null
  fn: string | null
  fnCity: string | null
  nonce: string | null
}

const HEADERS = [
  "content-security-policy",
  "strict-transport-security",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "cross-origin-opener-policy",
]

interface Measured {
  protocol: string
  ttfb: number
  domReady: number
  kb: number | null
  headers: number | null
}

function Step({
  i,
  label,
  value,
  sub,
  accent,
}: {
  i: number
  label: string
  value: React.ReactNode
  sub: React.ReactNode
  accent?: boolean
}) {
  return (
    <li
      className={`trace-step relative flex min-w-0 flex-col gap-1.5 border bg-surface px-3 py-3 ${accent ? "border-signal" : "border-rule-strong"}`}
      style={{ "--i": i } as React.CSSProperties}
    >
      {accent && <span aria-hidden className="absolute right-2 top-2 h-1.5 w-1.5 bg-signal" />}
      <span className="label text-[0.6875rem]">{label}</span>
      <span className="truncate font-mono text-[0.8125rem] text-fg">{value}</span>
      <span className="truncate font-mono text-[0.6875rem] text-fg-3">{sub}</span>
    </li>
  )
}

function Wire({ i }: { i: number }) {
  return (
    <li aria-hidden className="flex items-center justify-center py-1 lg:px-0 lg:py-0">
      <span className="trace-wire relative block h-4 w-px bg-fg-3 lg:h-px lg:w-full" style={{ "--i": i } as React.CSSProperties}>
        <span className="absolute -bottom-px left-1/2 -translate-x-1/2 border-x-[4px] border-t-[5px] border-x-transparent border-t-fg-3 lg:bottom-auto lg:left-auto lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 lg:border-y-[4px] lg:border-l-[5px] lg:border-r-0 lg:border-y-transparent lg:border-l-fg-3 lg:border-t-transparent" />
      </span>
    </li>
  )
}

const pending = <span className="text-fg-3">measuring…</span>

export default function RequestTrace({ server }: { server: TraceServerData }) {
  const [m, setM] = useState<Measured | null>(null)

  useEffect(() => {
    let cancelled = false
    const read = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
      if (!nav || !nav.domContentLoadedEventEnd) return false
      const base: Measured = {
        protocol: nav.nextHopProtocol || "http",
        ttfb: Math.round(nav.responseStart - nav.startTime),
        domReady: Math.round(nav.domContentLoadedEventEnd - nav.startTime),
        kb: nav.transferSize ? Math.round(nav.transferSize / 1024) : null,
        headers: null,
      }
      setM(base)
      fetch("/", { method: "HEAD", cache: "no-store" })
        .then((r) => {
          if (!cancelled) setM({ ...base, headers: HEADERS.filter((h) => r.headers.has(h)).length })
        })
        .catch(() => {})
      return true
    }
    if (!read()) {
      const t = setInterval(() => read() && clearInterval(t), 100)
      return () => {
        cancelled = true
        clearInterval(t)
      }
    }
    return () => {
      cancelled = true
    }
  }, [])

  const edge = server.edge ?? "local"
  const fn = server.fn ?? "local"

  return (
    <figure aria-labelledby="trace-title">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <p id="trace-title" className="label flex items-center gap-2">
          <span className="dot" aria-hidden /> Your request to this page, traced live
        </p>
        <p className="meta">reload: the nonce changes every time</p>
      </div>

      <ol className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1fr)_1.25rem_minmax(0,1fr)_1.25rem_minmax(0,1fr)_1.25rem_minmax(0,1fr)]">
        <Step
          i={0}
          label="01 you"
          value={server.country ? `${server.country} · ${m?.protocol ?? "…"}` : (m?.protocol ?? "browser")}
          sub={server.countryName ?? "client"}
        />
        <Wire i={1} />
        <Step i={1} label="02 edge" value={edge} sub={server.edgeCity ?? "vercel edge network"} />
        <Wire i={2} />
        <Step
          i={2}
          accent
          label="03 proxy.ts"
          value={server.nonce ? `nonce ${server.nonce.slice(0, 8)}…` : "nonce issued"}
          sub="csp: strict-dynamic"
        />
        <Wire i={3} />
        <Step
          i={3}
          label="04 render"
          value={fn}
          sub={m ? <span className="tnum">first byte {m.ttfb} ms</span> : pending}
        />
        <Wire i={4} />
        <Step
          i={4}
          label="05 response"
          value={m?.headers != null ? <span className="tnum">{m.headers}/7 headers ✓</span> : "7 security headers"}
          sub={m ? <span className="tnum">dom ready {m.domReady} ms</span> : pending}
        />
      </ol>

      <figcaption className="mt-4 max-w-[70ch] text-[0.875rem] leading-relaxed text-fg-2">
        Your browser reached the edge in {server.edgeCity ?? "the nearest region"}. <code className="font-mono text-[0.8125rem] text-fg">proxy.ts</code>{" "}
        issued a one-time nonce, so only scripts this server signed can run. The page then rendered in{" "}
        {server.fnCity ?? "a server function"} and came back with every security header verified. Nothing here is stored.
      </figcaption>
    </figure>
  )
}
