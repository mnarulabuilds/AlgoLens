import React, { useEffect, useMemo, useState } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  AUTOMATA_PRESETS,
  DFA_PSEUDOCODE,
  NFA_PSEUDOCODE,
  automataAlphabet,
  groupedAutomataTransitions,
  runAutomata,
} from "common/algorithms/automata"
import type { AutomataState } from "common/algorithms/automata"
import "./Automata.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof AUTOMATA_PRESETS

const AutoView = ({ s }: { s: AutomataState }) => {
  const pos = new Map(s.nodes.map((n) => [n.id, n]))
  const active = new Set(s.active)
  const edges = groupedAutomataTransitions(s.transitions)
  return (
    <>
      <div className="auto-tape" aria-label="Input tape">
        {s.input.split("").map((ch, i) => (
          <span
            key={i}
            className={`auto-sym ${i < s.index ? "is-read" : ""} ${
              i === s.index ? "is-cur" : ""
            }`}
          >
            {ch}
          </span>
        ))}
      </div>
      <div className="auto-stage">
        <svg viewBox="0 0 500 280" role="img" aria-label="Automaton">
          <defs>
            <marker
              id="auto-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path className="auto-arrow" d="M0,0 L10,5 L0,10 z" />
            </marker>
          </defs>
          {edges.map((t) => {
            const a = pos.get(t.from)
            const b = pos.get(t.to)
            if (!a || !b) return null
            const loop = t.from === t.to
            const loopUp = a.y < 140
            const label = t.symbols.join(",")
            if (loop) {
              const dir = loopUp ? -1 : 1
              return (
                <g key={`${t.from}-${t.to}`}>
                  <path
                    className="auto-edge"
                    markerEnd="url(#auto-arrow)"
                    d={`M ${a.x - 12} ${a.y + dir * 16} C ${a.x - 34} ${
                      a.y + dir * 62
                    }, ${a.x + 34} ${a.y + dir * 62}, ${a.x + 12} ${
                      a.y + dir * 16
                    }`}
                  />
                  <text className="auto-elabel" x={a.x} y={a.y + dir * 58}>
                    {label}
                  </text>
                </g>
              )
            }
            const dx = b.x - a.x
            const dy = b.y - a.y
            const len = Math.hypot(dx, dy) || 1
            const hasReverse = edges.some(
              (u) => u.from === t.to && u.to === t.from
            )
            const bend = hasReverse ? 18 : len > 200 ? 46 : 0
            const nx = (-dy / len) * bend
            const ny = (dx / len) * bend
            const x1 = a.x + (dx / len) * 24 + nx
            const y1 = a.y + (dy / len) * 24 + ny
            const x2 = b.x - (dx / len) * 26 + nx
            const y2 = b.y - (dy / len) * 26 + ny
            const mx = (x1 + x2) / 2 + nx
            const my = (y1 + y2) / 2 + ny - 8
            return (
              <g key={`${t.from}-${t.to}`}>
                <path
                  className="auto-edge"
                  markerEnd="url(#auto-arrow)"
                  d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + nx} ${
                    (y1 + y2) / 2 + ny
                  } ${x2} ${y2}`}
                />
                <text className="auto-elabel" x={mx} y={my}>
                  {label}
                </text>
              </g>
            )
          })}
          {s.nodes.map((n) => (
            <g
              key={n.id}
              className={`auto-node ${n.accept ? "is-accept" : ""} ${
                active.has(n.id) ? "is-active" : ""
              }`}
              transform={`translate(${n.x}, ${n.y})`}
            >
              <circle r="22" />
              {n.accept && (
                <circle r="16" fill="none" stroke="#4f46e5" strokeWidth="2" />
              )}
              <text y="4">{n.id}</text>
            </g>
          ))}
        </svg>
      </div>
    </>
  )
}

const AutomataPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in AUTOMATA_PRESETS
      ? (params.preset as PresetKey)
      : "ends01"
  const preset = AUTOMATA_PRESETS[key]
  const alphabet = automataAlphabet(preset)
  const requested = params.w ?? preset.input
  const urlInvalid = [...requested].some((ch) => !alphabet.includes(ch))
  const input = urlInvalid ? preset.input : requested
  const [draft, setDraft] = useState(requested)
  useEffect(() => setDraft(requested), [requested])
  const invalid = [...draft].filter((ch) => !alphabet.includes(ch))
  const frames = useMemo(() => recordFrames(runAutomata(preset, input)), [
    preset,
    input,
  ])
  return (
    <FrameVisualizer
      topicId="theory/Automata"
      frames={frames}
      pseudocode={preset.kind === "dfa" ? DFA_PSEUDOCODE : NFA_PSEUDOCODE}
      info={{
        name: "DFA & NFA",
        summary:
          "A DFA has one next state per symbol. An NFA may branch, including on ε, so the machine tracks a set of active states. Accept if an accepting state is active after the input is consumed.",
        complexity: "DFA O(|w|); NFA O(|w| · |Q|)",
      }}
      inputs={
        <>
          <PresetSelect
            id="auto-preset"
            label="Machine"
            value={key}
            options={(Object.keys(AUTOMATA_PRESETS) as PresetKey[]).map(
              (k) => ({
                value: k,
                label: AUTOMATA_PRESETS[k].label,
              })
            )}
            onChange={(v) =>
              setParams({
                preset: v,
                w: AUTOMATA_PRESETS[v as PresetKey].input,
                step: null,
              })
            }
          />
          <form
            className="d-flex gap-2 align-items-end"
            onSubmit={(e) => {
              e.preventDefault()
              if (invalid.length > 0) return
              setParams({ w: draft.slice(0, 16), step: null })
            }}
          >
            <div className="frame-viz-field">
              <label htmlFor="auto-input">Input string</label>
              <input
                id="auto-input"
                className="form-control form-control-sm"
                value={draft}
                aria-invalid={invalid.length > 0}
                onChange={(e) => setDraft(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={invalid.length > 0}
            >
              Run
            </button>
          </form>
          {invalid.length > 0 && (
            <p className="viz-result is-bad" role="alert">
              Use only {alphabet.join(", ")} for this machine.
            </p>
          )}
        </>
      }
      render={(s) => (
        <>
          <AutoView s={s} />
          <div className="viz-panel">
            <h3>Active states</h3>
            <div className="viz-chips">
              {s.active.length === 0 ? (
                <span className="viz-chip">∅</span>
              ) : (
                s.active.map((id) => (
                  <span className="viz-chip" key={id}>
                    {id}
                  </span>
                ))
              )}
            </div>
          </div>
          {s.result && (
            <p
              className={`viz-result ${s.accepted ? "" : "is-bad"}`}
              role="status"
            >
              {s.result}
            </p>
          )}
        </>
      )}
    />
  )
}

export default AutomataPage
