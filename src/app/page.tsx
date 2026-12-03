import Nav from "@/components/Nav"
import { headers } from "next/headers"
import Hero from "@/components/Hero"
import CommitLedger from "@/components/CommitLedger"
import Shell from "@/components/Shell"
import { traceFromHeaders } from "@/lib/trace"
import About from "@/components/About"
import Projects from "@/components/Projects"
import Experience from "@/components/Experience"
import Testimonials from "@/components/Testimonials"
import Stack from "@/components/Stack"
import Security from "@/components/Security"
import Writing from "@/components/Writing"
import Contact from "@/components/Contact"
import Footer from "@/components/Footer"
import { getAllPosts } from "@/lib/posts"
import { verifiedEndorsements } from "@/lib/data"

export default async function Home() {
  const posts = getAllPosts()
  const trace = traceFromHeaders(await headers())
  // Number the sections after About/Work/Experience in render order, so a hidden one leaves no gap
  const later = ["shell", verifiedEndorsements.length > 0 && "endorsements", "stack", "credentials", "writing", "contact"].filter(Boolean)
  const n = (id: string) => String(4 + later.indexOf(id)).padStart(2, "0")

  return (
    <>
      <Nav />
      <main id="main">
        <Hero trace={trace} />
        <CommitLedger />
        <About />
        <Projects />
        <Experience />
        <Shell index={n("shell")} posts={posts.map(({ slug, title }) => ({ slug, title }))} />
        <Testimonials index={n("endorsements")} />
        <Stack index={n("stack")} />
        <Security index={n("credentials")} />
        <Writing posts={posts.slice(0, 4)} total={posts.length} index={n("writing")} />
        <Contact index={n("contact")} />
      </main>
      <Footer />
    </>
  )
}
