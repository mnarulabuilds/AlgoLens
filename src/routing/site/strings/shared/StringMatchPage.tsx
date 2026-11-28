import React, { useEffect, useMemo, useState } from "react"
import { FrameVisualizer, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  kmp,
  rabinKarp,
  KMP_PSEUDOCODE,
  RK_PSEUDOCODE,
} from "common/algorithms/strings"
import StringMatchView from "./StringMatchView"

const ALGOS = {
  kmp: {
    run: kmp,
    pseudocode: KMP_PSEUDOCODE,
    info: {
      name: "Knuth–Morris–Pratt",
      summary:
        "Precomputes a failure table so the text pointer never moves backwards. After a mismatch, the pattern jumps ahead by its longest border.",
      complexity: "O(n + m)",
    },
  },
  rk: {
    run: rabinKarp,
    pseudocode: RK_PSEUDOCODE,
    info: {
      name: "Rabin–Karp",
      summary:
        "Compares a rolling hash of each text window with the pattern's hash, only checking characters when the hashes agree.",
      complexity: "O(n + m) expected, O(n·m) worst case",
    },
  },
} as const

const DEFAULTS = {
  kmp: { text: "ABABDABACDABABCABAB", pattern: "ABABCABAB" },
  rk: { text: "AABAACAADAABAABA", pattern: "AABA" },
}
const NO_DEFAULTS: Record<string, string> = {}
const MAX_TEXT = 40
const MAX_PATTERN = 12

const StringMatchPage = ({
  algo,
  topicId,
}: {
  algo: keyof typeof ALGOS
  topicId: string
}) => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const text = (params.text ?? DEFAULTS[algo].text).slice(0, MAX_TEXT)
  const pattern = (params.pattern ?? DEFAULTS[algo].pattern).slice(
    0,
    MAX_PATTERN
  )
  const [draft, setDraft] = useState({ text, pattern })
  const [error, setError] = useState<string | null>(null)
  useEffect(() => setDraft({ text, pattern }), [text, pattern])

  const def = ALGOS[algo]
  const frames = useMemo(() => recordFrames(def.run(text, pattern)), [
    def,
    text,
    pattern,
  ])

  const apply = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.text || !draft.pattern)
      return setError("Text and pattern are both required.")
    if (draft.text.length > MAX_TEXT || draft.pattern.length > MAX_PATTERN)
      return setError(
        `Keep text ≤ ${MAX_TEXT} and pattern ≤ ${MAX_PATTERN} characters.`
      )
    setError(null)
    setParams({ text: draft.text, pattern: draft.pattern, step: null })
  }

  return (
    <FrameVisualizer
      topicId={topicId}
      frames={frames}
      info={def.info}
      pseudocode={[...def.pseudocode]}
      initialSpeed={40}
      inputs={
        <form
          className="d-flex flex-wrap gap-3 align-items-end justify-content-center w-100"
          onSubmit={apply}
          noValidate
        >
          <div className="frame-viz-field" style={{ flex: 2, minWidth: 220 }}>
            <label htmlFor="sm-text">Text</label>
            <input
              id="sm-text"
              className="form-control form-control-sm"
              value={draft.text}
              maxLength={MAX_TEXT}
              onChange={(e) =>
                setDraft((d) => ({ ...d, text: e.target.value }))
              }
            />
          </div>
          <div className="frame-viz-field" style={{ flex: 1 }}>
            <label htmlFor="sm-pattern">Pattern</label>
            <input
              id="sm-pattern"
              className="form-control form-control-sm"
              value={draft.pattern}
              maxLength={MAX_PATTERN}
              onChange={(e) =>
                setDraft((d) => ({ ...d, pattern: e.target.value }))
              }
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            Run
          </button>
          {error && (
            <div className="invalid-feedback w-100 text-center">{error}</div>
          )}
        </form>
      }
      render={(state) => <StringMatchView state={state} />}
    />
  )
}

export default StringMatchPage
