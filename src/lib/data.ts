import type {
  CaseStudy,
  Certification,
  CTFEntry,
  Endorsement,
  Experience,
  SkillGroup,
  Stat,
} from "@/types"

export const siteUrl = "https://www.olayinka.name.ng"

export const meta = {
  name: "Olayinka Ojo",
  initials: "OO",
  role: "Software engineer · AI systems · Security",
  tagline: "I build systems that hold — and find the ones that don't.",
  bio: "I design and ship software, then think like the person trying to break it. For more than fifteen years that has meant secure infrastructure: authentication systems, CI/CD pipelines and SIEM-backed threat detection. Today it also means AI systems: evaluation backends and model integrations where the hard problems are trust boundaries, cost limits and consent, not prompts.",
  availability: "Available",
  availabilityDetail: "Remote · full-time & contract",
  location: "Nigeria",
  timezone: "WAT (UTC+1)",
  focus: "backend · ai systems · appsec",
  education: "B.Sc. Information Technology — National Open University of Nigeria",
  email: "olayinkaojo.ng@gmail.com",
  linkedin: "https://linkedin.com/in/olayinka-ojo",
  github: "https://github.com/olayinkaojo",
  githubHandle: "olayinkaojo",
  twitter: "https://twitter.com/olayinkaojo",
  cv: "/cv.pdf",
}

export const stats: Stat[] = [
  { value: "15+", label: "years in tech" },
  { value: "35%", label: "faster incident response" },
  { value: "30+", label: "client accounts secured" },
  { value: "85%", label: "CTF success rate" },
]

export const experiences: Experience[] = [
  {
    role: "Software Engineer & Security Analyst",
    company: "Lit Creative Designs Ltd",
    period: "2023 — 2025",
    highlight: "Cut critical incident response time by 35% across 30+ client accounts",
    bullets: [
      "Ran Splunk log analysis across client platforms for 18 months, identifying threats and improving uptime",
      "Engineered custom authentication modules with real-time permission controls for client web applications",
      "Built automated CI/CD pipelines that shortened release cycles and improved code stability",
      "Streamlined client workflows while measurably improving their security posture",
    ],
  },
  {
    role: "IT Systems Engineer & Incident Responder",
    company: "JOPAG Logistics Ltd",
    period: "2022 — 2023",
    highlight: "60% faster threat resolution; 100% of P1 incidents contained within SLA",
    bullets: [
      "Designed and implemented secure IT infrastructure, cutting system downtime by 40%",
      "Built a logistics management platform that increased delivery efficiency by 35%",
      "Led incident response on SIEM platforms, reducing average threat resolution time by 60%",
      "Drove enterprise-wide threat detection: 55% year-over-year drop in undetected security events",
    ],
  },
  {
    // TODO(olayinka): replace with real engagements — client type, what you
    // built or secured, and an outcome. Leave bullets empty to show
    // "available on request" instead of placeholder text.
    kind: "era",
    role: "Independent Systems & Security Engineering",
    company: "Self-employed · contract",
    period: "2010 — 2022",
    bullets: [],
  },
]

/* ── Featured work ──────────────────────────────────────
   Synced from github.com/olayinkaojo on 2026-12-03.
   Every claim below is traceable to the repo's README or source. */

export const projects: CaseStudy[] = [
  {
    slug: "securepay-verify",
    disciplines: ["software", "security"],
    number: "01",
    title: "SecurePay Verify",
    summary:
      "Fraud-scoring API in Go. Scores each payment against the user's own device, location and spending history.",
    language: "Go",
    stack: ["Go 1.22", "Turso / libSQL", "Next.js", "TypeScript"],
    repo: "https://github.com/olayinkaojo/securepay-verify",
    live: "https://securepay-verify-one.vercel.app",
    status: "deployed demo",
    updated: "2026-07-08",
    problem: [
      "Card-not-present fraud rarely shows up as one bad signal. It looks like a familiar account doing something unfamiliar: a device it has never used, a country it has never paid from, an amount several times its usual spend.",
      "SecurePay Verify scores each transaction against that user's history and returns a 0–100 risk score, the rules that fired, and a recommendation: allow, review or block. Version 1 is rules-only on purpose, so every decision can be explained line by line.",
    ],
    threats: [
      {
        threat: "Attacker repeats a risky payment until it becomes the user's \"normal\"",
        control:
          "Only allowed verifications write to history. Review and block outcomes go to a separate flagged_transactions table that the rules engine never reads.",
      },
      {
        threat: "API key leaks through the browser bundle",
        control:
          "The dashboard calls its own server-side route handlers, which attach X-API-Key. The key is never in a client component or a NEXT_PUBLIC_ variable.",
      },
      {
        threat: "Unauthenticated scoring requests",
        control:
          "Every request needs X-API-Key; anything else gets 401. The server refuses to start without SECUREPAY_API_KEY set.",
      },
      {
        threat: "Missing baseline produces false positives",
        control:
          "Rules without a baseline are skipped: an unresolvable IP or a user with no location history can't trigger location_mismatch.",
      },
    ],
    diagram: {
      width: 1008,
      height: 400,
      zones: [
        { label: "untrusted", x: 6, y: 26, w: 170, h: 112 },
        { label: "server-side · holds SECUREPAY_API_KEY", x: 206, y: 26, w: 796, h: 364 },
      ],
      nodes: [
        { id: "browser", label: "browser", sub: "form · no key", x: 16, y: 56, w: 150, kind: "client" },
        { id: "proxy", label: "route handler", sub: "Next.js · adds key", x: 222, y: 56, w: 150 },
        { id: "api", label: "Go API", sub: "auth · validate", x: 428, y: 56, w: 150 },
        { id: "engine", label: "rules.Evaluate", sub: "score 0–100", x: 634, y: 56, w: 150, accent: true },
        { id: "decision", label: "recommendation", sub: "allow · review · block", x: 840, y: 56, w: 150 },
        { id: "geo", label: "CountryForIP", sub: "longest-prefix stub", x: 428, y: 210, w: 150 },
        { id: "history", label: "user history", sub: "devices · places · txns", x: 634, y: 210, w: 150, kind: "store" },
        { id: "flagged", label: "flagged_txns", sub: "audit only", x: 840, y: 310, w: 150, kind: "store" },
      ],
      edges: [
        { from: "browser", to: "proxy", label: "POST" },
        { from: "proxy", to: "api", label: "+key" },
        { from: "api", to: "engine", label: "facts" },
        { from: "engine", to: "decision" },
        { from: "api", to: "geo", fromSide: "bottom", toSide: "top", label: "ip" },
        { from: "history", to: "engine", fromSide: "top", toSide: "bottom", label: "baseline" },
        {
          from: "decision",
          to: "history",
          fromSide: "bottom",
          toSide: "right",
          fromAt: 0.3,
          label: "allow → append",
          accent: true,
        },
        {
          from: "decision",
          to: "flagged",
          fromSide: "bottom",
          toSide: "top",
          fromAt: 0.78,
          toAt: 0.78,
          label: "review · block",
          dashed: true,
        },
      ],
    },
    diagramCaption:
      "The browser never holds the API key. Only allowed outcomes feed back into the baseline; flagged attempts are written to an audit table the engine never reads.",
    tradeoffs: [
      {
        decision: "Rules engine, no ML in v1",
        why: "Each flag maps to one readable condition and a fixed weight, so an analyst can see exactly why a payment was held.",
        cost: "Fixed thresholds don't adapt. A 3× average rule is blunt for users whose spending is irregular.",
      },
      {
        decision: "Go for the API",
        why: "A single static binary, the standard-library HTTP server, and table-driven tests for the scoring rules.",
        cost: "The dashboard is TypeScript, so request and response shapes are defined twice.",
      },
      {
        decision: "Pure-Go libSQL client (Turso)",
        why: "No CGO, so the API builds and deploys anywhere, and data persists independently of the host. Tests run against a temporary local SQLite file.",
        cost: "A network round trip to the database on every verification.",
      },
      {
        decision: "Stub GeoIP prefix table",
        why: "Keeps the demo self-contained and deterministic.",
        cost: "Covers demo ranges for five countries. Production needs a real provider such as MaxMind GeoLite2.",
      },
      {
        decision: "One shared API key",
        why: "The smallest auth that still keeps the scoring endpoint private during a demo.",
        cost: "No per-merchant identity and no rate limiting. The README marks the pair local-demo only.",
      },
    ],
    evidence: [
      { label: "Rule weights", value: "new_device +30 · location_mismatch +40 · unusual_amount +25", source: "internal/rules/engine.go" },
      { label: "Thresholds", value: "≥ 70 block · 40–69 review · < 40 allow", source: "internal/rules/engine.go" },
      { label: "Unusual amount", value: "amount > 3 × historical average", source: "internal/rules/engine.go" },
      { label: "Go test functions", value: "9 across rules, api and db packages", source: "internal/**/*_test.go" },
    ],
    impact: [
      "Demo dashboard deployed at securepay-verify-one.vercel.app.",
      "Status is MVP. The README says not to expose the API publicly as-is: one shared key, no rate limiting.",
    ],
    benchmarks: [],
  },
  {
    slug: "codejudge-ai",
    disciplines: ["software", "ai", "security"],
    number: "02",
    title: "CodeJudge AI",
    summary:
      "Code-evaluation backend with an LLM review provider. Queues untrusted submissions for an external sandbox, gates every model call behind consent and a budget, and never executes code itself.",
    language: "Python",
    stack: ["Python 3.12", "FastAPI", "PostgreSQL 16", "SQLAlchemy 2", "Alembic", "Docker Compose"],
    repo: "https://github.com/olayinkaojo/codejudge-ai",
    live: "https://codejudge-ai-eta.vercel.app",
    status: "deployed demo",
    updated: "2026-11-16",
    problem: [
      "A code-evaluation service is a remote-code-execution service by design. The hard part isn't running submissions. It's deciding where the trust boundary sits and what the API is allowed to believe.",
      "CodeJudge AI is the control plane: authenticated task and evaluation endpoints on FastAPI, PostgreSQL persistence, and a durable job queue. Execution is delegated to an operator-run isolated runner. If none is configured, jobs fail with sandbox_not_configured. They never fall back to running code locally.",
      "Code review goes through a provider boundary. The default provider is a deterministic local mock; an OpenAI provider can be enabled, but only with the user's explicit consent to send code externally. Every review returns structured findings (severity, line, evidence type, suggestion) rather than free text, so the UI never has to trust model prose.",
    ],
    threats: [
      {
        threat: "Submitted code escapes onto the API host",
        control:
          "The API and worker never spawn subprocesses, import submissions, fetch artifact URLs or mount a Docker socket. Only the worker talks to the configured SANDBOX_URL.",
      },
      {
        threat: "Client forges a passing score",
        control:
          "Clients can't supply test outcomes, scores, ownership or job state; unknown fields return 422. Scores stay null until a worker accepts a runner result.",
      },
      {
        threat: "Stolen bearer token",
        control:
          "Tokens expire after 24 hours and can be revoked with DELETE /auth/token. Only their SHA-256 digests are stored.",
      },
      {
        threat: "Source code sent to a third-party model without the user knowing",
        control:
          "The external provider requires an explicit external_consent flag; the default is a local mock. Source text is never stored, only a SHA-256 digest and line count.",
      },
      {
        threat: "Runaway model spend",
        control:
          "Every review reserves budget first, serialised across replicas with a Postgres advisory lock. Over the daily cap returns 429 and makes no provider call.",
      },
      {
        threat: "A slow model response overwrites a request that already failed",
        control:
          "Completion is a conditional update that requires the record to still be processing and inside its 20-second deadline.",
      },
      {
        threat: "Probing other users' resources",
        control: "Cross-user access returns 404 rather than 403, so IDs can't be confirmed by enumeration.",
      },
      {
        threat: "Resource exhaustion through large requests",
        control:
          "Request bodies, chunked included, are capped at 128 KiB (413). Runner responses are size-bounded and schema-checked.",
      },
      {
        threat: "Artifact reference used for SSRF or path traversal",
        control:
          "References are opaque IDs: 1–256 letters, digits, _ - and . characters. They are never interpreted as URLs, paths or commands.",
      },
    ],
    diagram: {
      width: 880,
      height: 380,
      zones: [{ label: "trust boundary · operator-run", x: 640, y: 218, w: 236, h: 132 }],
      nodes: [
        { id: "client", label: "client", sub: "bearer token", x: 16, y: 56, w: 150, kind: "client" },
        { id: "api", label: "FastAPI", sub: "422 · 404 · 413", x: 222, y: 56, w: 170 },
        { id: "db", label: "PostgreSQL", sub: "jobs · token digests", x: 448, y: 56, w: 170, kind: "store" },
        { id: "worker", label: "worker", sub: "SKIP LOCKED lease", x: 674, y: 56, w: 170, accent: true },
        { id: "runner", label: "isolated runner", sub: "not bundled", x: 674, y: 250, w: 170, kind: "external" },
      ],
      edges: [
        { from: "client", to: "api", label: "HTTPS" },
        { from: "api", to: "db", label: "insert" },
        { from: "worker", to: "db", fromSide: "left", toSide: "right", label: "claim" },
        {
          from: "worker",
          to: "runner",
          fromSide: "bottom",
          toSide: "top",
          fromAt: 0.28,
          toAt: 0.28,
          label: "artifact ID",
        },
        {
          from: "runner",
          to: "worker",
          fromSide: "top",
          toSide: "bottom",
          fromAt: 0.74,
          toAt: 0.74,
          label: "result",
          accent: true,
        },
      ],
    },
    diagramCaption:
      "The API only writes jobs; it never calls the runner. The worker claims one job per transaction, sends an opaque artifact ID with an Idempotency-Key, and writes back only a bounded, validated result.",
    tradeoffs: [
      {
        decision: "PostgreSQL as the queue (FOR UPDATE SKIP LOCKED)",
        why: "One less system to operate. Job creation is an atomic insert, and workers claim jobs transactionally without double-processing.",
        cost: "Throughput is bounded by the database. A dedicated broker would scale further.",
      },
      {
        decision: "At-least-once delivery with idempotency keys",
        why: "A worker can crash mid-job safely. The runner deduplicates on the evaluation UUID sent as Idempotency-Key.",
        cost: "The runner must return stable results across retries, which is a contract it has to honour.",
      },
      {
        decision: "No bundled sandbox",
        why: "A plain Docker container isn't a sufficient boundary for hostile multi-tenant code. Bundling one would imply a guarantee the project can't make.",
        cost: "Evaluations can't succeed until an operator deploys a hardened runner.",
      },
      {
        decision: "Structured findings and a mock provider by default",
        why: "A typed result (severity, line, evidence, suggestion) can be validated and rendered safely. The mock makes the whole review flow testable with no API key, no cost and no data leaving the system.",
        cost: "The default reviews are pattern-based, not real model output, until an operator enables a provider.",
      },
      {
        decision: "Migrations as an explicit deploy step",
        why: "Alembic revisions are reviewed and applied once. Tables are never created implicitly at API startup.",
        cost: "One more step in every deploy, and replicas can't start against an unmigrated schema.",
      },
    ],
    evidence: [
      { label: "Password hashing", value: "scrypt, salted · 12–128 characters", source: "app/auth.py" },
      { label: "Token lifetime", value: "24 h default · SHA-256 digest stored · revocable", source: "app/auth.py" },
      { label: "Body limit", value: "128 KiB, chunked included → 413", source: "app/middleware.py" },
      { label: "Job claim", value: "FOR UPDATE SKIP LOCKED", source: "app/worker.py" },
      { label: "Review budget", value: "Postgres advisory lock · 429 over daily cap", source: "docs/code-reviews.md" },
      { label: "Test suite", value: "API, worker, idempotency, migrations, Postgres, reviews", source: "tests/" },
    ],
    impact: [
      "Frontend deployed at codejudge-ai-eta.vercel.app.",
      "In Docker Compose, API and database ports bind to loopback only.",
    ],
    benchmarks: [
      { label: "CI test run", value: "132 passed against PostgreSQL 16", source: ".github/workflows/ci.yml" },
      { label: "Coverage", value: "95.12% (CI gate: 85%)", source: ".github/workflows/ci.yml" },
    ],
  },
  {
    slug: "vuneliq",
    disciplines: ["software", "security"],
    number: "03",
    title: "Vuneliq",
    summary:
      "Donation and impact tracker for a single organisation: money, goods, allocations and published outcomes, with role-checked server writes.",
    language: "TypeScript",
    stack: ["React", "Vite", "Node.js 24", "SQLite", "PostgreSQL (Supabase)", "Render"],
    repo: "https://github.com/olayinkaojo/vuneliq",
    status: "MVP",
    updated: "2026-10-22",
    problem: [
      "Small NGOs track donations in spreadsheets, where one bad edit can silently change a balance and nobody can say who made it. Donors are asked to trust totals they can't inspect.",
      "Vuneliq records money and physical goods, allocates them to campaigns, tracks spending and distribution, and publishes measured outputs. Admin, finance, project and donor roles see different things, and every write is checked on the server.",
    ],
    threats: [
      {
        threat: "Staff member changes a figure outside their role",
        control:
          "Server-side role checks on every write. The browser demo's role switcher is labelled a preview, not authentication.",
      },
      {
        threat: "Two people save over each other",
        control: "Optimistic version checks. A stale write gets HTTP 409 and must be re-applied.",
      },
      {
        threat: "Posted records altered to hide a discrepancy",
        control: "Posted financial records are immutable, and audit events are generated by the server, not the client.",
      },
      {
        threat: "Credential attacks on staff login",
        control: "scrypt hashes, a 12-character minimum, login throttling, and no default passwords.",
      },
      {
        threat: "Formula injection through CSV export",
        control: "Exports are sanitised; CSV safety is covered by tests.",
      },
      {
        threat: "Donor data exposed to the public",
        control: "Visitors see published campaigns and results only. Evidence notes stay private to staff.",
      },
    ],
    diagram: {
      width: 880,
      height: 340,
      nodes: [
        { id: "browser", label: "browser", sub: "React · Vite", x: 16, y: 56, w: 150, kind: "client" },
        { id: "server", label: "server/index.mjs", sub: "session · throttle", x: 222, y: 56, w: 170 },
        { id: "validate", label: "validate.mjs", sub: "role + integrity", x: 448, y: 56, w: 170, accent: true },
        { id: "store", label: "workspace", sub: "SQLite · Postgres", x: 674, y: 56, w: 170, kind: "store" },
        { id: "public", label: "public view", sub: "published only", x: 222, y: 236, w: 170 },
        { id: "audit", label: "audit events", sub: "server-generated", x: 674, y: 236, w: 170, kind: "store" },
      ],
      edges: [
        { from: "browser", to: "server", label: "cookie" },
        { from: "server", to: "validate", label: "write" },
        { from: "validate", to: "store", label: "tx+ver" },
        { from: "validate", to: "audit", fromSide: "bottom", toSide: "left", label: "emit", accent: true },
        { from: "server", to: "public", fromSide: "bottom", toSide: "top", label: "read" },
      ],
    },
    diagramCaption:
      "Every write passes role and integrity checks before a transaction that locks the workspace row and compares versions; stale writes return 409. Audit events come from the server, never the browser.",
    tradeoffs: [
      {
        decision: "Money stored as integer kobo",
        why: "No floating-point rounding in balances, so reconciliation is exact.",
        cost: "Every display path has to format from minor units.",
      },
      {
        decision: "React/Vite with Node's built-in SQLite instead of Next.js/Supabase",
        why: "Runs with zero external credentials, so it can be assessed locally with one command.",
        cost: "Needs a Node host with a persistent disk or an external Postgres, not static hosting.",
      },
      {
        decision: "One workspace row locked per transaction",
        why: "Serialised writes make balance guards simple to reason about.",
        cost: "Writes happen one at a time. Fine for one organisation, not for many.",
      },
      {
        decision: "Supabase as plain Postgres, not Supabase Auth",
        why: "Sessions and role checks live in one codebase the team controls.",
        cost: "Password reset and account management have to be built, and aren't yet.",
      },
    ],
    evidence: [
      { label: "Password policy", value: "scrypt · ≥ 12 characters · no defaults", source: "server/index.mjs" },
      { label: "Concurrency", value: "stale version → HTTP 409", source: "server/storage.mjs" },
      { label: "Database isolation", value: "dedicated schema · PUBLIC privileges revoked", source: "README.md" },
      { label: "Test suite", value: "reconciliation, CSV safety, permissions, donor privacy, stale writes", source: "tests/" },
    ],
    impact: [
      "Deploys to Render's free tier with Supabase Postgres from a render.yaml blueprint.",
      "TLS certificate verification is never disabled, and REQUIRE_DATABASE_URL stops startup instead of silently falling back to temporary storage.",
    ],
    benchmarks: [],
  },
  {
    slug: "buyecofitness",
    disciplines: ["software", "security"],
    number: "04",
    title: "BuyEcoFitness",
    summary:
      "Production store and admin for Ecofitness Hub: a 138-product catalogue, Paystack payments, quotes, delivery and role-based staff tools.",
    language: "TypeScript",
    stack: ["Next.js 16", "React 19", "PostgreSQL", "Prisma 7", "Paystack", "Resend", "Vitest"],
    repo: "https://github.com/olayinkaojo/buyecofitness",
    repoPrivate: true,
    live: "https://buyecofitness.vercel.app",
    status: "production",
    updated: "2026-11-30",
    problem: [
      "Ecofitness Hub sold gym equipment from a PDF catalogue. Most items had no fixed price: large machines are quoted per order, and delivery and installation depend on the site.",
      "BuyEcoFitness turns that catalogue into a mobile-first shop that handles both cases. Priced items go through Paystack checkout. Unpriced items go on a quote list that staff price in the admin. Delivery and installation are quoted after payment.",
    ],
    threats: [
      {
        threat: "Customer tampers with the price in the browser",
        control: "Prices are always recomputed on the server. The browser never sets an amount.",
      },
      {
        threat: "Forged payment confirmation",
        control: "Payments are verified with Paystack on return and confirmed by a webhook signed with HMAC-SHA512.",
      },
      {
        threat: "Webhook replay credits an order twice",
        control: "Each payment is applied exactly once.",
      },
      {
        threat: "Staff account misuse",
        control: "Roles restrict what each person can do, and every change is written to the activity log.",
      },
      {
        threat: "Credential attacks and form abuse",
        control: "bcrypt hashes, signed HTTP-only session cookies, and rate limits on login, checkout, quote and contact forms.",
      },
      {
        threat: "Test payments reaching production",
        control: "The local test-payment page disables itself automatically in production.",
      },
    ],
    diagram: {
      width: 880,
      height: 340,
      nodes: [
        { id: "shopper", label: "shopper", sub: "mobile browser", x: 16, y: 56, w: 150, kind: "client" },
        { id: "store", label: "storefront", sub: "server-side pricing", x: 222, y: 56, w: 170 },
        { id: "paystack", label: "Paystack", sub: "hosted checkout", x: 448, y: 56, w: 170, kind: "external" },
        { id: "webhook", label: "webhook", sub: "HMAC-SHA512 · once", x: 674, y: 56, w: 170, accent: true },
        { id: "staff", label: "staff", sub: "role-scoped", x: 16, y: 236, w: 150, kind: "client" },
        { id: "admin", label: "admin", sub: "signed cookie", x: 222, y: 236, w: 170 },
        { id: "log", label: "activity log", sub: "every change", x: 448, y: 236, w: 170, kind: "store" },
        { id: "db", label: "PostgreSQL", sub: "Prisma 7", x: 674, y: 236, w: 170, kind: "store" },
      ],
      edges: [
        { from: "shopper", to: "store", label: "cart" },
        { from: "store", to: "paystack", label: "amount" },
        { from: "paystack", to: "webhook", label: "event" },
        { from: "webhook", to: "db", fromSide: "bottom", toSide: "top", label: "mark paid", accent: true },
        { from: "staff", to: "admin", label: "login" },
        { from: "admin", to: "log", label: "write" },
        { from: "log", to: "db", label: "rows" },
      ],
    },
    diagramCaption:
      "The amount sent to Paystack is computed on the server. An order is marked paid only after a signed webhook is verified, and only once.",
    tradeoffs: [
      {
        decision: "Quote now, price later",
        why: "Matches how the business actually sells. Every product launched as \"price on request\", and staff add prices as supply is confirmed.",
        cost: "Two checkout paths to maintain.",
      },
      {
        decision: "Unguessable order links instead of customer accounts",
        why: "No password storage or account-takeover risk for buyers.",
        cost: "Anyone holding a link can see that order, so links have to be treated as secrets.",
      },
      {
        decision: "Catalogue extracted from the PDF with Python (PyMuPDF)",
        why: "138 products and photos imported reproducibly, with data issues logged in seed/REVIEW.md.",
        cost: "A second language in the repo for a mostly one-off pipeline.",
      },
      {
        decision: "Own the stack (Next.js + Prisma + Postgres) rather than a hosted store",
        why: "Quotes, delivery quotes and installation fees don't fit a standard cart. Typed data access end to end.",
        cost: "The business owns hosting and maintenance.",
      },
    ],
    evidence: [
      { label: "Webhook verification", value: "HMAC-SHA512 signature", source: "tests/paystack.test.ts" },
      { label: "Catalogue", value: "138 products · 50 marked home-friendly", source: "seed/catalog.json" },
      { label: "Admin sessions", value: "bcrypt · signed HTTP-only cookie", source: "src/proxy.ts" },
      { label: "Test suite", value: "pricing, CSV and Paystack signature tests (Vitest)", source: "tests/" },
    ],
    impact: [
      "Live at buyecofitness.vercel.app, serving Ecofitness Hub's home and business customers.",
      "Staff manage prices, stock, quotes, refunds and delivery from the admin, including bulk pricing via CSV.",
    ],
    benchmarks: [],
  },
]

export const projectsSyncedAt = "2026-12-03"

export const skillGroups: SkillGroup[] = [
  {
    category: "AI systems",
    skills: ["LLM provider integration", "Structured outputs", "Evaluation rubrics", "Execution sandboxing", "Prompt-injection defence", "Cost & rate budgets"],
  },
  { category: "Languages", skills: ["Go", "TypeScript", "JavaScript", "Python", "Ruby", "Bash", "SQL"] },
  {
    category: "Security",
    skills: ["Burp Suite", "Metasploit", "Nmap", "Wireshark", "Kali Linux", "Nessus", "Splunk", "Hydra", "John the Ripper", "Semgrep"],
  },
  {
    category: "Infrastructure",
    skills: ["Linux", "Windows Server", "Docker", "PostgreSQL", "Redis", "CI/CD", "SIEM", "RBAC"],
  },
  { category: "Web", skills: ["Next.js", "React", "Node.js", "FastAPI", "REST", "JWT", "Prisma"] },
]

export const ctfEntries: CTFEntry[] = [
  { year: "2024", platform: "Hack The Box", achievement: "85%+ completion rate" },
  { year: "2024", platform: "TryHackMe", achievement: "Multiple room completions" },
  { year: "2023", platform: "CTF challenges", achievement: "Penetration testing & vulnerability assessment" },
]

export const certifications: Certification[] = [
  { name: "Certified in Cybersecurity (CC)", issuer: "ISC2", year: "2025" },
  { name: "Leadership School", issuer: "Africa Centre for Leadership, Strategy & Development", year: "2025" },
  { name: "Cybersecurity Certification", issuer: "Youthrive", year: "2024" },
  { name: "Career Essentials in Cybersecurity", issuer: "Microsoft & LinkedIn", year: "2024" },
  { name: "Career Essentials in Generative AI", issuer: "Microsoft & LinkedIn", year: "2024" },
]

/* ── Endorsements ───────────────────────────────────────
   TODO(olayinka): for each, add the reviewer's real name and the URL of
   their LinkedIn profile or recommendation, once they've agreed to be
   named. Only entries with both are shown as verified. */
export const endorsements: Endorsement[] = [
  {
    quote:
      "Olayinka thinks like an attacker and builds like an engineer. He caught three authentication flaws in our system that two previous audits missed, then fixed them himself the same week.",
    name: null,
    title: "Engineering Lead",
    company: "Lit Creative Designs Ltd",
    linkedin: null,
  },
  {
    quote:
      "The CI/CD security pipeline he built became the standard across all our client deployments. We shipped faster and more safely at the same time.",
    name: null,
    title: "Technical Director",
    company: "Lit Creative Designs Ltd",
    linkedin: null,
  },
  {
    quote:
      "He reduced our incident response time dramatically and documented everything cleanly. It's rare to find someone equally comfortable writing code and investigating a live threat.",
    name: null,
    title: "Operations Manager",
    company: "JOPAG Logistics Ltd",
    linkedin: null,
  },
]

/** Only endorsements a reader can check. The section stays hidden until there is at least one. */
export const verifiedEndorsements = endorsements.filter((e) => e.name && e.linkedin)
