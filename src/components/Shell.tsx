import Section, { KV } from "@/components/Section"
import Terminal from "@/components/Terminal"

export default function Shell({ index, posts }: { index: string; posts: { slug: string; title: string }[] }) {
  return (
    <Section
      id="shell"
      index={index}
      name="Shell"
      meta={
        <>
          <KV k="try">audit --self</KV>
          <KV k="keys">tab · ↑↓ · ctrl+l</KV>
        </>
      }
    >
      <h2 className="h2 text-fg">Or skip the page and use the shell.</h2>
      <p className="prose-col mt-6 text-fg-2">
        A small command interpreter over this site&apos;s content. <code className="font-mono text-[0.9375rem] text-fg">audit --self</code>{" "}
        fetches the live security headers you were just served.
      </p>
      <div className="mt-10">
        <Terminal posts={posts} />
      </div>
    </Section>
  )
}
