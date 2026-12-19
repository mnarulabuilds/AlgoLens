import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import {
  parseIntParam,
  useVisualizerParams,
} from "common/hooks/useVisualizerParams"
import {
  SEG_DEFAULT_ARRAY,
  SEG_DEFAULT_QUERY,
  SEG_PSEUDOCODE,
  segmentTreeDemo,
} from "common/algorithms/segmentTree"
import type { SegState } from "common/algorithms/segmentTree"
import "./SegmentTree.module.scss"

const NO_DEFAULTS: Record<string, string> = {}

const TreeView = ({ s }: { s: SegState }) => {
  const byId = new Map(s.nodes.map((n) => [n.id, n]))
  return (
    <div className="seg-stage">
      <svg viewBox="0 0 640 280" role="img" aria-label="Segment tree">
        {s.nodes.flatMap((n) =>
          [n.left, n.right]
            .filter((id): id is number => id !== null)
            .map((id) => {
              const c = byId.get(id)
              if (!c) return null
              return (
                <line
                  key={`${n.id}-${id}`}
                  className="seg-edge"
                  x1={n.x}
                  y1={n.y}
                  x2={c.x}
                  y2={c.y}
                />
              )
            })
        )}
        {s.nodes.map((n) => (
          <g
            key={n.id}
            className={`seg-node ${s.highlight.includes(n.id) ? "is-hot" : ""}`}
            transform={`translate(${n.x}, ${n.y})`}
          >
            <rect x="-28" y="-16" width="56" height="32" rx="6" />
            <text y="-2">
              [{n.l},{n.r}]
            </text>
            <text y="12">{n.value === null ? "·" : n.value}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

const SegmentTreePage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const ql = parseIntParam(params.l, SEG_DEFAULT_QUERY[0], 0, 5)
  const qr = parseIntParam(params.r, SEG_DEFAULT_QUERY[1], 0, 5)
  const queryLeft = Math.min(ql, qr)
  const queryRight = Math.max(ql, qr)
  const frames = useMemo(
    () =>
      recordFrames(
        segmentTreeDemo([...SEG_DEFAULT_ARRAY], queryLeft, queryRight)
      ),
    [queryLeft, queryRight]
  )
  return (
    <FrameVisualizer
      topicId="ds/SegmentTree"
      frames={frames}
      pseudocode={SEG_PSEUDOCODE}
      info={{
        name: "Segment Tree",
        summary:
          "A segment tree stores range aggregates in a binary tree over array intervals. Build is linear-time; a range query walks only the nodes that cover the requested interval.",
        complexity: "Build O(n), range query O(log n)",
      }}
      inputs={
        <>
          <PresetSelect
            id="seg-l"
            label="Query left"
            value={String(queryLeft)}
            options={SEG_DEFAULT_ARRAY.map((_, i) => ({
              value: String(i),
              label: String(i),
            }))}
            onChange={(v) => setParams({ l: v, step: null })}
          />
          <PresetSelect
            id="seg-r"
            label="Query right"
            value={String(queryRight)}
            options={SEG_DEFAULT_ARRAY.map((_, i) => ({
              value: String(i),
              label: String(i),
            }))}
            onChange={(v) => setParams({ r: v, step: null })}
          />
        </>
      }
      render={(s) => (
        <>
          <div className="seg-array" aria-label="Input array">
            {s.array.map((v, i) => {
              const inQuery =
                s.query !== undefined && i >= s.query[0] && i <= s.query[1]
              return (
                <div
                  key={i}
                  className={`seg-cell ${inQuery ? "is-query" : ""}`}
                >
                  <div className="small text-muted">{i}</div>
                  {v}
                </div>
              )
            })}
          </div>
          <TreeView s={s} />
          <div className="viz-panel">
            <h3>Query</h3>
            <div className="viz-chips">
              <span className="viz-chip">Phase: {s.phase}</span>
              {s.partial !== undefined && (
                <span className="viz-chip">Running sum: {s.partial}</span>
              )}
            </div>
          </div>
          {s.answer !== undefined && (
            <p className="viz-result" role="status">
              Range sum = {s.answer}
            </p>
          )}
        </>
      )}
    />
  )
}

export default SegmentTreePage
