import type { Diagram, DiagramEdge, DiagramNode, Side } from "@/types"

const NODE_H = 64
const CHAR_W = 6.6 // Geist Mono at 11px

type Pt = [number, number]

const h = (n: DiagramNode) => n.h ?? NODE_H

function anchor(n: DiagramNode, side: Side, at = 0.5): Pt {
  switch (side) {
    case "top":
      return [n.x + n.w * at, n.y]
    case "bottom":
      return [n.x + n.w * at, n.y + h(n)]
    case "left":
      return [n.x, n.y + h(n) * at]
    case "right":
      return [n.x + n.w, n.y + h(n) * at]
  }
}

function defaultSides(a: DiagramNode, b: DiagramNode): [Side, Side] {
  if (b.x >= a.x + a.w) return ["right", "left"]
  if (b.x + b.w <= a.x) return ["left", "right"]
  return b.y > a.y ? ["bottom", "top"] : ["top", "bottom"]
}

const isH = (s: Side) => s === "left" || s === "right"

/** Orthogonal route: straight, one elbow, or a mid-point dogleg. */
function route(p1: Pt, s1: Side, p2: Pt, s2: Side): Pt[] {
  if (isH(s1) && isH(s2)) {
    if (p1[1] === p2[1]) return [p1, p2]
    const mx = (p1[0] + p2[0]) / 2
    return [p1, [mx, p1[1]], [mx, p2[1]], p2]
  }
  if (!isH(s1) && !isH(s2)) {
    if (p1[0] === p2[0]) return [p1, p2]
    const my = (p1[1] + p2[1]) / 2
    return [p1, [p1[0], my], [p2[0], my], p2]
  }
  return isH(s1) ? [p1, [p2[0], p1[1]], p2] : [p1, [p1[0], p2[1]], p2]
}

function labelPoint(pts: Pt[]): Pt {
  let best = 0
  let bestLen = -1
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1])
    if (len > bestLen) {
      best = i
      bestLen = len
    }
  }
  const [a, b] = [pts[best], pts[best + 1]]
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

function Edge({ e, nodes, id }: { e: DiagramEdge; nodes: Map<string, DiagramNode>; id: string }) {
  const a = nodes.get(e.from)
  const b = nodes.get(e.to)
  if (!a || !b) return null
  const [ds1, ds2] = defaultSides(a, b)
  const s1 = e.fromSide ?? ds1
  const s2 = e.toSide ?? ds2
  const pts = route(anchor(a, s1, e.fromAt), s1, anchor(b, s2, e.toAt), s2)
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")
  const [lx, ly] = labelPoint(pts)
  const lw = (e.label?.length ?? 0) * CHAR_W + 10

  return (
    <g>
      <path
        d={d}
        fill="none"
        className={e.accent ? "stroke-signal" : "stroke-fg-3"}
        strokeWidth={1}
        strokeDasharray={e.dashed ? "4 3" : undefined}
        markerEnd={`url(#${id}-${e.accent ? "arrow-signal" : "arrow"})`}
        shapeRendering="crispEdges"
      />
      {e.label && (
        <g>
          <rect x={lx - lw / 2} y={ly - 9} width={lw} height={18} className="fill-bg" />
          <text
            x={lx}
            y={ly + 3.5}
            textAnchor="middle"
            className={`font-mono text-[11px] ${e.accent ? "fill-signal" : "fill-fg-2"}`}
          >
            {e.label}
          </text>
        </g>
      )}
    </g>
  )
}

function Node({ n }: { n: DiagramNode }) {
  const H = h(n)
  const stroke = n.accent ? "stroke-signal" : "stroke-rule-strong"
  return (
    <g>
      <rect
        x={n.x + 0.5}
        y={n.y + 0.5}
        width={n.w - 1}
        height={H - 1}
        className={`${n.kind === "client" ? "fill-bg" : "fill-surface"} ${stroke}`}
        strokeDasharray={n.kind === "external" ? "4 3" : undefined}
        shapeRendering="crispEdges"
      />
      {n.kind === "store" && (
        <line x1={n.x} x2={n.x + n.w} y1={n.y + 6.5} y2={n.y + 6.5} className={stroke} shapeRendering="crispEdges" />
      )}
      {n.accent && <rect x={n.x + n.w - 12} y={n.y + 6} width={6} height={6} className="fill-signal" />}
      <text x={n.x + 12} y={n.y + 28} className="fill-fg font-sans text-[13px] font-medium">
        {n.label}
      </text>
      {n.sub && (
        <text x={n.x + 12} y={n.y + 46} className="fill-fg-3 font-mono text-[11px]">
          {n.sub}
        </text>
      )}
    </g>
  )
}

export default function ArchitectureDiagram({
  diagram,
  id,
  title,
  caption,
}: {
  diagram: Diagram
  id: string
  title: string
  caption: string
}) {
  const nodes = new Map(diagram.nodes.map((n) => [n.id, n]))
  const desc = diagram.edges
    .map((e) => `${nodes.get(e.from)?.label} → ${nodes.get(e.to)?.label}${e.label ? ` (${e.label})` : ""}`)
    .join("; ")

  return (
    <figure>
      <div className="overflow-x-auto border border-rule bg-bg">
        <svg
          viewBox={`0 0 ${diagram.width} ${diagram.height}`}
          role="img"
          aria-labelledby={`${id}-title ${id}-desc`}
          className="block w-full min-w-[720px]"
        >
          <title id={`${id}-title`}>{title}</title>
          <desc id={`${id}-desc`}>{desc}</desc>
          <defs>
            {(["arrow", "arrow-signal"] as const).map((m) => (
              <marker key={m} id={`${id}-${m}`} viewBox="0 0 8 8" refX={8} refY={4} markerWidth={8} markerHeight={8} orient="auto-start-reverse" markerUnits="userSpaceOnUse">
                <path d="M0,0 L8,4 L0,8 z" className={m === "arrow" ? "fill-fg-3" : "fill-signal"} />
              </marker>
            ))}
          </defs>

          {diagram.zones?.map((z) => (
            <g key={z.label}>
              <rect x={z.x + 0.5} y={z.y + 0.5} width={z.w} height={z.h} fill="none" className="stroke-rule-strong" strokeDasharray="2 4" shapeRendering="crispEdges" />
              <text x={z.x + 10} y={z.y + 16} className="fill-fg-3 font-mono text-[10px] uppercase tracking-[0.08em]">
                {z.label}
              </text>
            </g>
          ))}
          {diagram.edges.map((e, i) => (
            <Edge key={i} e={e} nodes={nodes} id={id} />
          ))}
          {diagram.nodes.map((n) => (
            <Node key={n.id} n={n} />
          ))}
        </svg>
      </div>
      <figcaption className="mt-4 grid grid-cols-1 gap-3 text-[0.9375rem] leading-relaxed text-fg-2 md:grid-cols-[1fr_auto] md:gap-10">
        <span className="max-w-[64ch]">{caption}</span>
        <span className="meta flex flex-wrap items-center gap-x-4 gap-y-1 md:justify-end" aria-hidden>
          {(
            [
              ["service", <rect key="r" x="0.5" y="0.5" width="13" height="9" className="fill-surface stroke-rule-strong" />],
              [
                "store",
                <g key="g">
                  <rect x="0.5" y="0.5" width="13" height="9" className="fill-surface stroke-rule-strong" />
                  <line x1="0" x2="14" y1="3" y2="3" className="stroke-rule-strong" />
                </g>,
              ],
              ["external", <rect key="r" x="0.5" y="0.5" width="13" height="9" fill="none" strokeDasharray="2 2" className="stroke-fg-3" />],
              ["focus", <rect key="r" x="0.5" y="0.5" width="13" height="9" fill="none" className="stroke-signal" />],
            ] as const
          ).map(([label, shape]) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <svg width="14" height="10" viewBox="0 0 14 10" shapeRendering="crispEdges">
                {shape}
              </svg>
              {label}
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  )
}
