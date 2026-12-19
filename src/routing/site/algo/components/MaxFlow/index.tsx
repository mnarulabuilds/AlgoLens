import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  edmondsKarp,
  MAXFLOW_PRESETS,
  MAXFLOW_PSEUDOCODE,
} from "common/algorithms/maxFlow"
import type { MaxFlowState } from "common/algorithms/maxFlow"
import "./MaxFlow.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof MAXFLOW_PRESETS

const FlowView = ({ s }: { s: MaxFlowState }) => {
  const pos = new Map(s.nodes.map((n) => [n.id, n]))
  const active = new Set(s.activeEdges)
  const drawn = new Set(s.edges.map((e) => `${e.from}->${e.to}`))
  const residualHops = s.activeEdges.filter((key) => !drawn.has(key))
  return (
    <div className="mf-stage">
      <svg viewBox="0 0 560 320" role="img" aria-label="Flow network">
        <defs>
          <marker
            id="mf-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        {s.edges.map((e) => {
          const a = pos.get(e.from)
          const b = pos.get(e.to)
          if (!a || !b) return null
          const dx = b.x - a.x
          const dy = b.y - a.y
          const len = Math.hypot(dx, dy) || 1
          const x1 = a.x + (dx / len) * 22
          const y1 = a.y + (dy / len) * 22
          const x2 = b.x - (dx / len) * 24
          const y2 = b.y - (dy / len) * 24
          const mx = (x1 + x2) / 2
          const my = (y1 + y2) / 2 - 8
          const reverseKey = `${e.to}->${e.from}`
          const on =
            active.has(`${e.from}->${e.to}`) ||
            (!drawn.has(reverseKey) && active.has(reverseKey))
          return (
            <g key={`${e.from}-${e.to}`}>
              <line
                className={`mf-edge ${on ? "is-active" : ""}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                markerEnd="url(#mf-arrow)"
              />
              <text className="mf-label" x={mx} y={my}>
                {e.flow}/{e.cap}
              </text>
            </g>
          )
        })}
        {residualHops.map((key) => {
          const [from, to] = key.split("->")
          const a = pos.get(from)
          const b = pos.get(to)
          if (!a || !b) return null
          const dx = b.x - a.x
          const dy = b.y - a.y
          const len = Math.hypot(dx, dy) || 1
          return (
            <line
              key={`res-${key}`}
              className="mf-edge is-active is-residual"
              x1={a.x + (dx / len) * 22}
              y1={a.y + (dy / len) * 22}
              x2={b.x - (dx / len) * 24}
              y2={b.y - (dy / len) * 24}
              markerEnd="url(#mf-arrow)"
            />
          )
        })}
        {s.nodes.map((n) => (
          <g
            key={n.id}
            className={`mf-node ${
              n.id === s.source || n.id === s.sink ? "is-end" : ""
            }`}
            transform={`translate(${n.x}, ${n.y})`}
          >
            <circle r="20" />
            <text y="5">{n.id}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

const MaxFlowPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in MAXFLOW_PRESETS
      ? (params.preset as PresetKey)
      : "textbook"
  const frames = useMemo(
    () => recordFrames(edmondsKarp(MAXFLOW_PRESETS[key])),
    [key]
  )
  return (
    <FrameVisualizer
      topicId="algo/MaxFlow"
      frames={frames}
      pseudocode={MAXFLOW_PSEUDOCODE}
      info={{
        name: "Maximum Flow (Edmonds–Karp)",
        summary:
          "Edmonds–Karp repeatedly finds a shortest residual path with BFS and pushes the bottleneck capacity. Edge labels show flow/capacity.",
        complexity: "O(V E²)",
      }}
      inputs={
        <PresetSelect
          id="mf-preset"
          label="Network"
          value={key}
          options={(Object.keys(MAXFLOW_PRESETS) as PresetKey[]).map((k) => ({
            value: k,
            label: MAXFLOW_PRESETS[k].label,
          }))}
          onChange={(v) => setParams({ preset: v, step: null })}
        />
      }
      render={(s) => (
        <>
          <FlowView s={s} />
          <div className="viz-panel">
            <h3>Flow</h3>
            <div className="viz-chips">
              <span className="viz-chip">|f| = {s.maxFlow}</span>
              {s.bottleneck !== undefined && (
                <span className="viz-chip">Bottleneck {s.bottleneck}</span>
              )}
              {s.path.length > 0 && (
                <span className="viz-chip">{s.path.join(" → ")}</span>
              )}
            </div>
          </div>
          {s.result && (
            <p className="viz-result" role="status">
              {s.result}
            </p>
          )}
        </>
      )}
    />
  )
}

export default MaxFlowPage
