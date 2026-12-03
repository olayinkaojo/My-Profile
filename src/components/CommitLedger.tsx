import { KV } from "@/components/Section"
import Disciplines from "@/components/Disciplines"
import { ago, getRecentCommits } from "@/lib/github"
import { meta } from "@/lib/data"

export default async function CommitLedger() {
  const commits = await getRecentCommits()
  if (commits.length === 0) return null

  return (
    <section aria-labelledby="ledger-title" className="rule-t">
      <div className="mx-auto grid max-w-frame grid-cols-1 border-x border-rule lg:grid-cols-12">
        <div className="border-rule px-6 pt-10 lg:col-span-3 lg:border-r lg:px-8 lg:py-10">
          <p id="ledger-title" className="label flex items-center gap-2">
            <span className="dot" aria-hidden /> Recent commits
          </p>
          <div className="mt-4 hidden flex-col gap-1.5 lg:flex">
            <KV k="source">github/{meta.githubHandle}</KV>
            <KV k="refresh">every 15 min</KV>
          </div>
        </div>
        <ol className="min-w-0 px-6 pb-10 pt-4 lg:col-span-9 lg:px-12 lg:py-10">
          {commits.map((c) => (
            <li key={c.repo + c.sha} className="border-b border-rule last:border-b-0">
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="row-link grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-1 py-2.5 font-mono text-[0.8125rem] md:grid-cols-[5rem_9.5rem_auto_minmax(0,1fr)_4.5rem]"
              >
                <time dateTime={c.date} className="tnum whitespace-nowrap text-fg-3">
                  {ago(c.date)}
                </time>
                <span className="truncate text-fg-2 md:order-none">{c.repo}</span>
                <span className="hidden md:inline-flex">
                  <Disciplines value={c.disciplines} />
                </span>
                <span className="col-span-3 truncate text-fg md:col-span-1">{c.message}</span>
                <span className="row-arrow hidden text-right text-fg-3 md:block">{c.sha} ↗</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
