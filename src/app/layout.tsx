import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { headers } from "next/headers"
import { ThemeProvider } from "@/lib/theme"
import CommandPalette from "@/components/CommandPalette"
import { getAllPosts } from "@/lib/posts"
import { meta, siteUrl } from "@/lib/data"
import "./globals.css"

const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
// Geist Mono's latin subset has no → ≤ ≠. next/font's metric-matched Arial
// fallback renders those blank in Chrome, so fall back to real monospace
// system fonts instead.
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
})

const description =
  "Software engineer building backend and AI systems with security designed in. 15+ years across authentication, CI/CD, fraud scoring and threat detection."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${meta.name} — Software Engineer · AI Systems · Security`,
    template: `%s — ${meta.name}`,
  },
  description,
  authors: [{ name: meta.name, url: siteUrl }],
  creator: meta.name,
  openGraph: {
    title: `${meta.name} — Software Engineer · AI Systems · Security`,
    description,
    url: siteUrl,
    siteName: meta.name,
    type: "website",
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: `${meta.name} — Software Engineer · AI Systems · Security`,
    description,
    creator: "@olayinkaojo",
  },
  alternates: {
    canonical: siteUrl,
    types: { "application/rss+xml": `${siteUrl}/writing/feed.xml` },
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
}

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: meta.name,
  url: siteUrl,
  jobTitle: "Software Engineer",
  sameAs: [meta.github, meta.linkedin, meta.twitter],
  knowsAbout: ["Software Engineering", "AI Systems", "LLM Evaluation", "Application Security", "Threat Detection", "Go", "Python", "TypeScript"],
}

// Runs before first paint so the stored or preferred theme never flashes.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined
  const posts = getAllPosts().map(({ slug, title }) => ({ slug, title }))

  return (
    <html lang="en-GB" data-theme="dark" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-fg focus:px-3 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <ThemeProvider>
          {children}
          <CommandPalette posts={posts} />
        </ThemeProvider>
      </body>
    </html>
  )
}
