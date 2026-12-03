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
  // x-vercel-id looks like "lhr1::iad1::abc123-…": edge region, then function region
  const parts = (h.get("x-vercel-id") ?? "").split("::")
  const edge = parts.length > 2 ? parts[0] : null
  const fn = parts.length > 2 ? parts[1] : null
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
