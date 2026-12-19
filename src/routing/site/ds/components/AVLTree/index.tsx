import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import { avlInsert, AVL_PRESETS, AVL_PSEUDOCODE } from "common/algorithms/avl"
import type { AvlState } from "common/algorithms/avl"
import "./AVLTree.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof AVL_PRESETS

const TreeView = ({ s }: { s: AvlState }) => {
  const byId = new Map(s.nodes.map((n) => [n.id, n]))
  const width = Math.max(280, ...s.nodes.map((n) => n.x + 40), 280)
  const height = Math.max(240, ...s.nodes.map((n) => n.y + 40), 240)
  return (
    <div className="avl-stage">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="AVL tree">
        {s.nodes.flatMap((n) =>
          [n.left, n.right]
            .filter((id): id is number => id !== null)
            .map((id) => {
              const c = byId.get(id)
              if (!c) return null
              return (
                <line
                  key={`${n.id}-${id}`}
                  className="avl-edge"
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
            className={`avl-node ${s.highlight.includes(n.id) ? "is-hot" : ""}`}
            transform={`translate(${n.x}, ${n.y})`}
          >
            <circle r="18" />
            <text y="5">{n.value}</text>
            <text className="avl-meta" y="-24">
              h{n.height} b{n.balance}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

const AVLTreePage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in AVL_PRESETS
      ? (params.preset as PresetKey)
      : "mixed"
  const frames = useMemo(
    () => recordFrames(avlInsert([...AVL_PRESETS[key].keys])),
    [key]
  )
  return (
    <FrameVisualizer
      topicId="ds/AVLTree"
      frames={frames}
      pseudocode={AVL_PSEUDOCODE}
      info={{
        name: "AVL Tree",
        summary:
          "An AVL tree is a BST that restores balance after every insert with rotations. Watch LL, RR, LR, and RL cases keep every node’s balance in {−1, 0, 1}.",
        complexity: "O(log n) insert, search, and delete",
      }}
      inputs={
        <PresetSelect
          id="avl-preset"
          label="Insert sequence"
          value={key}
          options={(Object.keys(AVL_PRESETS) as PresetKey[]).map((k) => ({
            value: k,
            label: AVL_PRESETS[k].label,
          }))}
          onChange={(v) => setParams({ preset: v, step: null })}
        />
      }
      render={(s) => (
        <>
          <TreeView s={s} />
          <div className="viz-panel">
            <h3>Inorder</h3>
            <div className="viz-chips">
              {s.inorder.length === 0 ? (
                <span className="text-muted small">empty</span>
              ) : (
                s.inorder.map((v, i) => (
                  <span className="viz-chip" key={`${v}-${i}`}>
                    {v}
                  </span>
                ))
              )}
            </div>
          </div>
          {s.rotation && (
            <p className="viz-result" role="status">
              Rotation case {s.rotation}
            </p>
          )}
        </>
      )}
    />
  )
}

export default AVLTreePage
