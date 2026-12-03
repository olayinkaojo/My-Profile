import { NextResponse, type NextRequest } from "next/server"

/**
 * Per-request CSP nonce.
 *
 * script-src uses a nonce + 'strict-dynamic': only scripts Next.js renders with
 * this request's nonce (and what they load) can run. Next reads the nonce from
 * the request's CSP header and applies it to its own scripts automatically.
 *
 * style-src keeps 'unsafe-inline' because React renders `style` attributes,
 * which nonces can't cover. Styles can't execute code; scripts are the
 * boundary that matters.
 *
 * The remaining security headers are static and live in next.config.ts so
 * they also cover assets this proxy doesn't run on.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64")
  const isDev = process.env.NODE_ENV === "development"

  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob:`,
    `font-src 'self'`,
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self' mailto:`,
    `frame-ancestors 'none'`,
    `manifest-src 'self'`,
    `worker-src 'self' blob:`,
    ...(isDev ? [] : [`upgrade-insecure-requests`]),
  ].join("; ")

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-nonce", nonce)
  requestHeaders.set("Content-Security-Policy", csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set("Content-Security-Policy", csp)
  return response
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|fonts/|cv.pdf|robots.txt|sitemap.xml).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
}
