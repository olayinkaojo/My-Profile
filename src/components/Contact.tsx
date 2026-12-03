import ContactForm from "@/components/ContactForm"
import Section, { KV } from "@/components/Section"
import { meta } from "@/lib/data"

export default function Contact({ index = "08" }: { index?: string }) {
  return (
    <Section id="contact" index={index} name="Contact">
      <h2 className="display text-fg">Let&apos;s talk.</h2>
      <a href={`mailto:${meta.email}`} className="link mt-8 inline-block break-all font-mono text-[clamp(1rem,2.2vw,1.375rem)]">
        {meta.email}
      </a>

      <div className="mt-16 grid grid-cols-1 gap-14 xl:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <p className="mb-4 max-w-[48ch] text-fg-2">
            Open to security engineering roles, contract work and consulting.
          </p>
          <KV k="status">
            <span className="inline-flex items-center gap-2 text-fg">
              <span className="dot" aria-hidden /> available
            </span>
          </KV>
          <KV k="type">full-time & contract</KV>
          <KV k="where">remote · any time zone</KV>
          <KV k="github">
            <a href={meta.github} target="_blank" rel="noopener noreferrer" className="link">
              {meta.githubHandle}
            </a>
          </KV>
          <KV k="linkedin">
            <a href={meta.linkedin} target="_blank" rel="noopener noreferrer" className="link">
              olayinka-ojo
            </a>
          </KV>
          <KV k="cv">
            <a href={meta.cv} download className="link">
              cv.pdf
            </a>
          </KV>
        </div>
        <ContactForm email={meta.email} />
      </div>
    </Section>
  )
}
