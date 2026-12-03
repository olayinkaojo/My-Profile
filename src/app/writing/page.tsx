import type { Metadata } from "next"
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { KV } from "@/components/Section"
import { PostList } from "@/components/Writing"
import { getAllPosts } from "@/lib/posts"
import { siteUrl } from "@/lib/data"

const description = "Essays on security engineering, detection and building software from Africa."
const ogImage = `${siteUrl}/writing/og?title=${encodeURIComponent("Writing")}&tags=${encodeURIComponent("Security,Engineering")}`

export const metadata: Metadata = {
  title: "Writing",
  description,
  alternates: { canonical: `${siteUrl}/writing` },
  openGraph: { title: "Writing — Olayinka Ojo", description, url: `${siteUrl}/writing`, images: [{ url: ogImage, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: "Writing — Olayinka Ojo", description, images: [ogImage] },
}

export default function WritingIndex() {
  const posts = getAllPosts()

  return (
    <>
      <Nav />
      <main id="main" className="pt-[var(--nav-h)]">
        <div className="mx-auto grid max-w-frame grid-cols-1 border-x border-rule lg:grid-cols-12">
          <aside className="border-rule px-6 pt-12 lg:col-span-3 lg:border-r lg:px-8 lg:py-24">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <p className="label">§ Writing</p>
              <div className="mt-6 flex flex-col gap-1.5">
                <KV k="posts">{posts.length}</KV>
                <KV k="feed">
                  <a href="/writing/feed.xml" className="link">
                    rss
                  </a>
                </KV>
              </div>
            </div>
          </aside>
          <div className="min-w-0 px-6 pb-24 pt-8 lg:col-span-9 lg:px-12 lg:py-24">
            <h1 className="display text-fg">Writing</h1>
            <p className="prose-col mt-6 text-lg text-fg-2">{description}</p>
            <div className="mt-16">
              <PostList posts={posts} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
