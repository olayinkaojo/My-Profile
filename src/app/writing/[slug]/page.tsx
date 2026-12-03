import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { marked } from "marked"
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { KV } from "@/components/Section"
import { formatDate } from "@/components/Writing"
import { getAllPosts, getAllSlugs, getPostBySlug } from "@/lib/posts"
import { siteUrl } from "@/lib/data"

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }))
}

function load(slug: string) {
  if (!getAllSlugs().includes(slug)) return null
  return getPostBySlug(slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = load((await params).slug)
  if (!post) return {}
  const url = `${siteUrl}/writing/${post.slug}`
  const og = `${siteUrl}/writing/og?title=${encodeURIComponent(post.title)}&tags=${encodeURIComponent(post.tags.join(","))}`
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: { title: post.title, description: post.excerpt, type: "article", publishedTime: post.date, url, images: [{ url: og, width: 1200, height: 630, alt: post.title }] },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images: [og] },
  }
}

export default async function PostPage({ params }: Props) {
  const post = load((await params).slug)
  if (!post) notFound()

  const html = await marked(post.content, { gfm: true, breaks: false })
  const all = getAllPosts()
  const i = all.findIndex((p) => p.slug === post.slug)
  const newer = all[i - 1]
  const older = all[i + 1]

  return (
    <>
      <Nav />
      <main id="main" className="pt-[var(--nav-h)]">
        <article className="mx-auto grid max-w-frame grid-cols-1 border-x border-rule lg:grid-cols-12">
          <aside className="border-rule px-6 pt-12 lg:col-span-3 lg:border-r lg:px-8 lg:py-24">
            <div className="flex flex-col gap-1.5 lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <Link href="/writing" className="label mb-6 transition-colors duration-150 ease-snap hover:text-fg">
                ← Writing
              </Link>
              <KV k="date">
                <time dateTime={post.date} className="tnum">
                  {formatDate(post.date)}
                </time>
              </KV>
              <KV k="read">{post.readingTime}</KV>
              {post.tags.length > 0 && <KV k="tags">{post.tags.join(" · ").toLowerCase()}</KV>}
            </div>
          </aside>

          <div className="min-w-0 px-6 pb-24 pt-8 lg:col-span-9 lg:px-12 lg:py-24">
            <h1 className="h2 max-w-[24ch] text-fg">{post.title}</h1>
            {post.excerpt && <p className="prose-col mt-6 text-lg leading-relaxed text-fg-2">{post.excerpt}</p>}
            <hr className="my-12 border-0 border-t border-rule" />
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

            <nav aria-label="More writing" className="mt-20 grid grid-cols-1 gap-px border border-rule bg-rule sm:grid-cols-2">
              {[
                { p: older, k: "← older" },
                { p: newer, k: "newer →" },
              ].map(({ p, k }) =>
                p ? (
                  <Link key={k} href={`/writing/${p.slug}`} className="row-link bg-bg p-5">
                    <span className="label">{k}</span>
                    <span className="mt-2 block text-[0.9375rem] font-medium text-fg">{p.title}</span>
                  </Link>
                ) : (
                  <span key={k} className="bg-bg p-5" />
                )
              )}
            </nav>
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}
