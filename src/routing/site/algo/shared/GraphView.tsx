import React from "react"
import type { GraphState } from "common/algorithms/graphs"
import "./GraphView.module.scss"

const R = 26
const COMPONENT_COLORS = [
  "#f59e0b",
  "#10b981",
  "#6366f1",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
  "#a855f7",
  "#ef4444",
]

const GraphView = ({ state }: { state: GraphState }) => {
  const {
    graph,
    tone,
    badge,
    activeEdges,
    reversed,
    component,
    lists,
    result,
  } = state
  const pos = new Map(graph.nodes.map((n) => [n.id, n]))
  const active = new Set(activeEdges)
  const width = Math.max(...graph.nodes.map((n) => n.x)) + 80
  const height = Math.max(...graph.nodes.map((n) => n.y)) + 80

  return (
    <div>
      <div className="graph-view">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Graph">
          <defs>
            <marker
              id="gv-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" className="gv-arrowhead" />
            </marker>
            <marker
              id="gv-arrow-active"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" className="gv-arrowhead is-active" />
            </marker>
          </defs>
          {graph.edges.map((e) => {
            const [fromId, toId] = reversed ? [e.to, e.from] : [e.from, e.to]
            const a = pos.get(fromId)
            const b = pos.get(toId)
            if (!a || !b) return null
            const dx = b.x - a.x
            const dy = b.y - a.y
            const len = Math.hypot(dx, dy) || 1
            const x1 = a.x + (dx / len) * R
            const y1 = a.y + (dy / len) * R
            const x2 = b.x - (dx / len) * (R + 2)
            const y2 = b.y - (dy / len) * (R + 2)
            const isActive =
              active.has(`${fromId}->${toId}`) ||
              active.has(`${toId}->${fromId}`) ||
              active.has(`${e.from}->${e.to}`)
            return (
              <line
                key={`${e.from}-${e.to}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={`gv-edge ${isActive ? "is-active" : ""}`}
                markerEnd={
                  graph.directed
                    ? `url(#${isActive ? "gv-arrow-active" : "gv-arrow"})`
                    : undefined
                }
              />
            )
          })}
          {graph.nodes.map((n) => {
            const c = component?.[n.id]
            const fill =
              c !== undefined
                ? COMPONENT_COLORS[c % COMPONENT_COLORS.length]
                : undefined
            return (
              <g
                key={n.id}
                className={`gv-node tone-${tone[n.id] ?? "default"}`}
              >
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={R}
                  style={fill ? { fill } : undefined}
                />
                <text
                  x={n.x}
                  y={n.y}
                  className="gv-label"
                  dominantBaseline="central"
                  textAnchor="middle"
                >
                  {n.id.length > 4 ? n.id.slice(0, 4) : n.id}
                </text>
                {n.id.length > 4 && <title>{n.id}</title>}
                {badge[n.id] && (
                  <text
                    x={n.x}
                    y={n.y + R + 14}
                    className="gv-badge"
                    textAnchor="middle"
                  >
                    {badge[n.id]}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      {lists.map((l) => (
        <div className="viz-panel" key={l.label}>
          <h3>{l.label}</h3>
          <div className="viz-chips">
            {l.items.length === 0 ? (
              <span className="text-muted small">empty</span>
            ) : (
              l.items.map((x, i) => (
                <span className="viz-chip" key={`${x}-${i}`}>
                  {x}
                </span>
              ))
            )}
          </div>
        </div>
      ))}
      {result && (
        <p
          className={`viz-result ${/not|cycle/i.test(result) ? "is-bad" : ""}`}
          role="status"
        >
          {result}
        </p>
      )}
    </div>
  )
}

export default GraphView

export const GraphLegend = () => (
  <ul className="gv-legend" aria-label="Colour legend">
    <li>
      <span className="swatch tone-active" /> Active / in queue
    </li>
    <li>
      <span className="swatch tone-visited" /> Visited
    </li>
    <li>
      <span className="swatch tone-done" /> Done
    </li>
    <li>
      <span className="swatch tone-conflict" /> Conflict
    </li>
  </ul>
)
