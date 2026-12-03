import type { TraceServerData } from "@/components/RequestTrace"

// Vercel region codes → city. https://vercel.com/docs/edge-network/regions
const REGIONS: Record<string, string> = {
  arn1: "Stockholm", bom1: "Mumbai", cdg1: "Paris", cle1: "Cleveland", cpt1: "Cape Town",
  dub1: "Dublin", dxb1: "Dubai", fra1: "Frankfurt", gru1: "São Paulo", hkg1: "Hong Kong",
  hnd1: "Tokyo", iad1: "Washington, D.C.", icn1: "Seoul", kix1: "Osaka", lhr1: "London",
  pdx1: "Portland", sfo1: "San Francisco", sin1: "Singapore", syd1: "Sydney",
}

/** Facts about the visitor's request, read from headers Vercel sets. Absent locally. */
export function traceFromHeaders(h: Headers): TraceServerData {
  // The request's x-vercel-id starts with the edge region ("lhr1::…"). The
  // function region isn't in it yet; Vercel exposes it as VERCEL_REGION.
  const first = (h.get("x-vercel-id") ?? "").split("::")[0]
  const edge = /^[a-z]{3}\d$/.test(first) ? first : null
  const fn = process.env.VERCEL_REGION && /^[a-z]{3}\d$/.test(process.env.VERCEL_REGION) ? process.env.VERCEL_REGION : null
  const country = h.get("x-vercel-ip-country")
  let countryName: string | null = null
  try {
    countryName = country ? (new Intl.DisplayNames(["en"], { type: "region" }).of(country) ?? null) : null
  } catch {}
  return {
    country,
    countryName,
    edge,
    edgeCity: edge ? (REGIONS[edge] ?? null) : null,
    fn,
    fnCity: fn ? (REGIONS[fn] ?? null) : null,
    nonce: h.get("x-nonce"),
  }
}
