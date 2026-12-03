import Section from "@/components/Section"
import { certifications, ctfEntries } from "@/lib/data"

export default function Security({ index = "06" }: { index?: string }) {
  return (
    <Section id="credentials" index={index} name="Credentials">
      <h2 className="h2 text-fg">Certifications and practice.</h2>

      <div className="mt-14 grid grid-cols-1 gap-14 xl:grid-cols-2">
        <div>
          <h3 className="label">Certifications</h3>
          <table className="mt-4 w-full border-t border-rule text-left">
            <tbody>
              {certifications.map((c) => (
                <tr key={c.name} className="border-b border-rule align-baseline">
                  <td className="py-4 pr-4">
                    <span className="block text-[0.9375rem] font-medium text-fg">{c.name}</span>
                    <span className="meta mt-0.5 block">{c.issuer}</span>
                  </td>
                  <td className="meta tnum py-4 text-right">{c.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="label">Offensive practice</h3>
          <table className="mt-4 w-full border-t border-rule text-left">
            <tbody>
              {ctfEntries.map((c) => (
                <tr key={c.platform} className="border-b border-rule align-baseline">
                  <td className="py-4 pr-4">
                    <span className="block text-[0.9375rem] font-medium text-fg">{c.platform}</span>
                    <span className="meta mt-0.5 block">{c.achievement}</span>
                  </td>
                  <td className="meta tnum py-4 text-right">{c.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  )
}
