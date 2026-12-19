import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  andrewHull,
  HULL_PRESETS,
  HULL_PSEUDOCODE,
} from "common/algorithms/convexHull"
import type { HullState } from "common/algorithms/convexHull"
import "./ConvexHull.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof HULL_PRESETS

const HullView = ({ s }: { s: HullState }) => {
  const map = new Map(s.points.map((p) => [p.id, p]))
  const poly = (ids: number[]) =>
    ids
      .map((id) => map.get(id))
      .filter(Boolean)
      .map((p) => `${p!.x},${p!.y}`)
      .join(" ")
  const hullSet = new Set(s.hull)
  return (
    <div className="hull-stage">
      <svg viewBox="0 0 240 210" role="img" aria-label="Convex hull">
        {s.lower.length > 1 && (
          <polyline className="hull-line" points={poly(s.lower)} />
        )}
        {s.upper.length > 1 && (
          <polyline className="hull-line" points={poly(s.upper)} />
        )}
        {s.hull.length > 1 && (
          <polygon
            className="hull-line"
            points={poly([...s.hull, s.hull[0]])}
          />
        )}
        {s.considering && (
          <polyline className="hull-turn" points={poly(s.considering)} />
        )}
        {s.points.map((p) => (
          <g key={p.id}>
            <circle
              className={`hull-pt ${s.current === p.id ? "is-hot" : ""} ${
                hullSet.has(p.id) ? "is-hull" : ""
              }`}
              cx={p.x}
              cy={p.y}
              r="5"
            />
            <text className="hull-label" x={p.x + 7} y={p.y - 7}>
              {p.id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

const ConvexHullPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in HULL_PRESETS
      ? (params.preset as PresetKey)
      : "scatter"
  const frames = useMemo(
    () => recordFrames(andrewHull(HULL_PRESETS[key].points)),
    [key]
  )
  return (
    <FrameVisualizer
      topicId="algo/ConvexHull"
      frames={frames}
      pseudocode={HULL_PSEUDOCODE}
      info={{
        name: "Convex Hull (Andrew’s monotone chain)",
        summary:
          "Sort points left to right, then keep only left turns while building the lower and upper chains. Interior points get popped as soon as they sit inside a candidate edge.",
        complexity: "O(n log n) from the sort; the scan itself is O(n)",
      }}
      inputs={
        <PresetSelect
          id="hull-preset"
          label="Point set"
          value={key}
          options={(Object.keys(HULL_PRESETS) as PresetKey[]).map((k) => ({
            value: k,
            label: HULL_PRESETS[k].label,
          }))}
          onChange={(v) => setParams({ preset: v, step: null })}
        />
      }
      render={(s) => (
        <>
          <HullView s={s} />
          <div className="viz-panel">
            <h3>Chains</h3>
            <div className="viz-chips">
              <span className="viz-chip">Phase: {s.phase}</span>
              <span className="viz-chip">
                Lower: {s.lower.join(", ") || "—"}
              </span>
              <span className="viz-chip">
                Upper: {s.upper.join(", ") || "—"}
              </span>
            </div>
          </div>
          {s.hull.length > 0 && (
            <p className="viz-result" role="status">
              Hull: {s.hull.join(" → ")}
            </p>
          )}
        </>
      )}
    />
  )
}

export default ConvexHullPage
