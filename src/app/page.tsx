import Nav from "@/components/Nav"
import Hero from "@/components/Hero"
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

export default function Home() {
  const posts = getAllPosts()

  return (
    <>
      <Nav />
      <main id="main">
        <Hero posts={posts.map(({ slug, title }) => ({ slug, title }))} />
        <About />
        <Projects />
        <Experience />
        <Testimonials />
        <Stack />
        <Security />
        <Writing posts={posts.slice(0, 4)} total={posts.length} />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
