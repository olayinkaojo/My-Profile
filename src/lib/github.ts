import { meta, projects } from "@/lib/data"
import type { Discipline } from "@/types"

export interface Commit {
  repo: string
  sha: string
  message: string
  date: string
  url: string
  disciplines: Discipline[]
}

interface ApiCommit {
  sha: string
  html_url: string
  commit: { message: string; committer: { date: string } | null; author: { date: string } | null }
}

/**
 * Latest commits across the featured repos. Cached for 15 minutes in the data
 * cache, so GitHub sees a handful of requests an hour however busy the site is.
 * Times out fast and returns [] on any failure: the ledger hides, the page renders.
 * Set GITHUB_TOKEN in Vercel for a higher rate limit (optional, read-only scope).
 */
export async function getRecentCommits(limit = 6): Promise<Commit[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-commit-ledger",
  }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

  const perRepo = await Promise.all(
    projects.filter((p) => !p.repoPrivate).map(async (p) => {
      try {
        const res = await fetch(`https://api.github.com/repos/${meta.githubHandle}/${p.slug}/commits?per_page=5`, {
          headers,
          next: { revalidate: 900 },
          signal: AbortSignal.timeout(2500),
        })
        if (!res.ok) return []
        const data = (await res.json()) as ApiCommit[]
        return data.map((c) => ({
          repo: p.slug,
          sha: c.sha.slice(0, 7),
          message: c.commit.message.split("\n")[0],
          date: c.commit.committer?.date ?? c.commit.author?.date ?? "",
          url: c.html_url,
          disciplines: p.disciplines,
        }))
      } catch {
        return []
      }
    })
  )

  return perRepo
    .flat()
    .filter((c) => c.date && !/^Merge (pull request|branch)/.test(c.message))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
}

export function ago(iso: string, now = Date.now()) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`
  if (s < 86400) return `${Math.round(s / 3600)}h ago`
  if (s < 86400 * 30) return `${Math.round(s / 86400)}d ago`
  const d = new Date(iso)
  const sameYear = d.getUTCFullYear() === new Date(now).getUTCFullYear()
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", ...(sameYear ? {} : { year: "2-digit" }), timeZone: "UTC" })
}
