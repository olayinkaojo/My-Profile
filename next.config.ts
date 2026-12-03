import type { NextConfig } from "next"

/**
 * Static security headers for every response, assets included.
 * The Content-Security-Policy is per-request (nonce) and set in src/proxy.ts.
 */
const securityHeaders = [
  // Two years, all subdomains, eligible for the browser preload list
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Legacy counterpart of CSP frame-ancestors 'none'
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: [
      "accelerometer=()",
      "autoplay=()",
      "browsing-topics=()",
      "camera=()",
      "display-capture=()",
      "geolocation=()",
      "gyroscope=()",
      "magnetometer=()",
      "microphone=()",
      "payment=()",
      "usb=()",
    ].join(", "),
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
  async redirects() {
    // Writing and Blog are one section now. Keep old links and RSS subscribers working.
    // Retired posts (rewritten Dec 2026) land on the index instead of a 404.
    const retired = "building-rbac-that-holds-under-attack|cicd-security-gates|from-firewalls-to-foundation-models|siem-tuning-for-small-teams|threat-intelligence-african-smes"
    return [
      { source: `/:section(writing|blog)/:slug(${retired})`, destination: "/writing", permanent: true },
      { source: "/blog", destination: "/writing", permanent: true },
      { source: "/blog/feed.xml", destination: "/writing/feed.xml", permanent: true },
      { source: "/blog/og", destination: "/writing/og", permanent: true },
      { source: "/blog/:slug", destination: "/writing/:slug", permanent: true },
    ]
  },
}

export default nextConfig
