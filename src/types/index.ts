export interface Stat {
  /** Final value, rendered as-is in SSR HTML, e.g. "35%" or "15+" */
  value: string
  label: string
}

export interface Experience {
  role: string
  company: string
  period: string
  /** An era block groups years of independent work rather than one employer */
  kind?: "role" | "era"
  highlight?: string
  bullets: string[]
}

export interface SkillGroup {
  category: string
  skills: string[]
}

export interface CTFEntry {
  year: string
  platform: string
  achievement: string
}

export interface Certification {
  name: string
  issuer: string
  year: string
  /** Credential verification URL, if the issuer provides one */
  verifyUrl?: string
}

export interface Endorsement {
  quote: string
  /** Real reviewer name. Leave null until they've agreed to be named. */
  name: string | null
  title: string
  company: string
  /** e.g. "Managed Olayinka at X" — written or approved by the reviewer */
  relationship?: string
  /** LinkedIn profile or recommendation URL. Shown as the verification link. */
  linkedin: string | null
}

/* ── Case studies ───────────────────────────────────── */

export type NodeKind = "service" | "store" | "external" | "client"

export interface DiagramNode {
  id: string
  label: string
  sub?: string
  x: number
  y: number
  w: number
  h?: number
  kind?: NodeKind
  /** Draw with the signal colour — the component the case study is about */
  accent?: boolean
}

export type Side = "top" | "right" | "bottom" | "left"

export interface DiagramEdge {
  from: string
  to: string
  fromSide?: Side
  toSide?: Side
  /** 0..1 position along the side, default 0.5 */
  fromAt?: number
  toAt?: number
  label?: string
  accent?: boolean
  dashed?: boolean
}

export interface DiagramZone {
  label: string
  x: number
  y: number
  w: number
  h: number
}

export interface Diagram {
  width: number
  height: number
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  zones?: DiagramZone[]
}

export interface ThreatControl {
  threat: string
  control: string
}

export interface TradeOff {
  decision: string
  why: string
  cost: string
}

export interface Evidence {
  label: string
  value: string
  /** Where a reader can check it: a file path in the repo or a URL */
  source: string
}

export type Discipline = "software" | "ai" | "security"

export interface CaseStudy {
  slug: string
  /** Which of the three practices this project exercises — drives the SW/AI/SEC matrix */
  disciplines: Discipline[]
  number: string
  title: string
  summary: string
  language: string
  stack: string[]
  repo: string
  /** Repo is private (e.g. client work): show the fact, never a dead link */
  repoPrivate?: boolean
  live?: string
  status: "production" | "deployed demo" | "MVP"
  /** Last push to the default branch, YYYY-MM-DD */
  updated: string
  problem: string[]
  threats: ThreatControl[]
  diagram: Diagram
  diagramCaption: string
  tradeoffs: TradeOff[]
  evidence: Evidence[]
  impact: string[]
  /** Measured benchmarks only. Leave empty rather than estimate. */
  benchmarks: Evidence[]
}
