import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  MINIMAX_PRESETS,
  MINIMAX_PSEUDOCODE,
  searchTicTacToe,
} from "common/algorithms/minimax"
import type { MinimaxState, SearchMode } from "common/algorithms/minimax"
import "./MinimaxAlphaBeta.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof MINIMAX_PRESETS

function formatBound(value: number): string {
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "−∞"
  return String(value)
}

const View = ({ s }: { s: MinimaxState }) => (
  <>
    <div className="mm-board" aria-label="Tic-tac-toe board">
      {s.board.map((cell, i) => (
        <div key={i} className={`mm-cell ${s.bestMove === i ? "is-best" : ""}`}>
          {cell ?? ""}
        </div>
      ))}
    </div>
    <div className="mm-tree" aria-label="Search tree">
      {s.nodes.map((n) => (
        <div
          key={n.id}
          className={`mm-node ${s.current === n.id ? "is-hot" : ""} ${
            n.pruned ? "is-pruned" : ""
          }`}
          style={{ marginLeft: n.depth * 12 }}
        >
          #{n.id} d{n.depth} {n.maximizing ? "max" : "min"} move{" "}
          {n.move ?? "root"} score {n.score ?? "…"} α={formatBound(n.alpha)} β=
          {formatBound(n.beta)}
          {n.pruned ? " · pruned" : ""}
        </div>
      ))}
    </div>
  </>
)

const MinimaxPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const mode: SearchMode = params.mode === "minimax" ? "minimax" : "alphabeta"
  const key: PresetKey =
    (params.preset ?? "") in MINIMAX_PRESETS
      ? (params.preset as PresetKey)
      : "mid"
  const frames = useMemo(
    () => recordFrames(searchTicTacToe([...MINIMAX_PRESETS[key].board], mode)),
    [key, mode]
  )
  return (
    <FrameVisualizer
      topicId="games/MinimaxAlphaBeta"
      frames={frames}
      pseudocode={MINIMAX_PSEUDOCODE}
      info={{
        name: "Minimax & Alpha-Beta",
        summary:
          "Minimax explores the tic-tac-toe tree assuming both players play perfectly. Alpha-beta keeps the same answer while skipping branches that cannot change the chosen move.",
        complexity:
          "Minimax O(b^d); alpha-beta can approach O(b^{d/2}) with good move order",
      }}
      inputs={
        <>
          <PresetSelect
            id="mm-mode"
            label="Search"
            value={mode}
            options={[
              { value: "alphabeta", label: "Alpha-beta pruning" },
              { value: "minimax", label: "Plain minimax" },
            ]}
            onChange={(v) =>
              setParams({ mode: v === "alphabeta" ? null : v, step: null })
            }
          />
          <PresetSelect
            id="mm-preset"
            label="Position"
            value={key}
            options={(Object.keys(MINIMAX_PRESETS) as PresetKey[]).map((k) => ({
              value: k,
              label: MINIMAX_PRESETS[k].label,
            }))}
            onChange={(v) => setParams({ preset: v, step: null })}
          />
        </>
      }
      render={(s) => (
        <>
          <View s={s} />
          <div className="viz-panel">
            <h3>Search</h3>
            <div className="viz-chips">
              <span className="viz-chip">visited {s.visited}</span>
              <span className="viz-chip">pruned {s.pruned}</span>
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

export default MinimaxPage
