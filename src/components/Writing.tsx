import Link from "next/link"
import Section, { KV } from "@/components/Section"
import type { PostMeta } from "@/lib/posts"

export function formatDate(d: string, month: "short" | "long" = "short") {
  return new Date(d).toLocaleDateString("en-GB", { year: "numeric", month, day: "2-digit", timeZone: "UTC" })
}

export function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ol className="border-t border-rule">
      {posts.map((p) => (
        <li key={p.slug} className="border-b border-rule">
          <Link href={`/writing/${p.slug}`} className="row-link grid grid-cols-1 gap-x-8 gap-y-2 px-1 py-6 sm:grid-cols-[8rem_1fr_auto]">
            <time dateTime={p.date} className="meta tnum">
              {formatDate(p.date)}
            </time>
            <span className="min-w-0">
              <span className="block text-[1.0625rem] font-medium tracking-[-0.01em] text-fg">{p.title}</span>
              {p.excerpt && <span className="mt-1.5 block max-w-[64ch] text-[0.9375rem] leading-relaxed text-fg-2">{p.excerpt}</span>}
            </span>
            <span className="meta hidden whitespace-nowrap sm:block">{p.readingTime}</span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

export default function Writing({ posts, total, index = "07" }: { posts: PostMeta[]; total: number; index?: string }) {
  return (
    <Section
      id="writing"
      index={index}
      name="Writing"
      meta={
        <>
          <KV k="posts">{total}</KV>
          <KV k="feed">
            <a href="/writing/feed.xml" className="link">
              rss
            </a>
          </KV>
        </>
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="h2 text-fg">Notes from the work.</h2>
        <Link href="/writing" className="btn">
          All writing →
        </Link>
      </div>
      <div className="mt-14">
        <PostList posts={posts} />
      </div>
    </Section>
  )
}
