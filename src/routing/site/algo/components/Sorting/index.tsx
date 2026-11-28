import React, { useEffect, useMemo, useState } from "react"
import { FaRandom } from "react-icons/fa"
import PseudocodeViewer from "common/components/PseudocodeViewer"
import {
  useVisualizerParams,
  parseIntParam,
} from "common/hooks/useVisualizerParams"
import { useUser } from "common/context/UserContext"
import {
  SORT_ALGORITHMS,
  SORT_ALGORITHM_BY_ID,
  isSortAlgorithmId,
} from "common/algorithms/sorting"
import type { SortAlgorithmId } from "common/algorithms/sorting"
import {
  ARRAY_PRESETS,
  generateArray,
  parseNumberList,
  randomSeed,
} from "common/helpers/random"
import type { ArrayPreset } from "common/helpers/random"
import {
  recordFrames,
  useFramePlayer,
  FramePlayerControls,
  addQuizzes,
  sortQuiz,
  QuizPrompt,
  QuizToggle,
  useQuizScore,
} from "common/player"
import SortBars, { SortLegend } from "./SortBars"
import SortRace from "./SortRace"
import ComplexityPanel from "./ComplexityPanel"
import "./SortingVisualizer.module.scss"

const TOPIC_ID = "algo/Sorting"
type Mode = "visualize" | "race" | "complexity"
const MODES: { id: Mode; label: string }[] = [
  { id: "visualize", label: "Visualize" },
  { id: "race", label: "Sort Race" },
  { id: "complexity", label: "Complexity" },
]
const DEFAULT_RACE: SortAlgorithmId[] = [
  "bubble",
  "insertion",
  "merge",
  "quick",
]
const PARAM_DEFAULTS: Record<string, string> = {}

const isPreset = (v: string | undefined): v is ArrayPreset =>
  ARRAY_PRESETS.some((p) => p.id === v)

const SortingVisualizer = () => {
  const { markComplete } = useUser()
  const [params, setParams] = useVisualizerParams(PARAM_DEFAULTS)

  const mode: Mode = MODES.some((m) => m.id === params.mode)
    ? (params.mode as Mode)
    : "visualize"
  const algoId: SortAlgorithmId = isSortAlgorithmId(params.algo ?? "")
    ? (params.algo as SortAlgorithmId)
    : "bubble"
  const size = parseIntParam(params.size, mode === "race" ? 30 : 24, 5, 100)
  const preset: ArrayPreset = isPreset(params.preset) ? params.preset : "random"
  const [fallbackSeed] = useState(randomSeed)
  const seed = parseIntParam(params.seed, fallbackSeed, 0)
  const raceIds = useMemo<SortAlgorithmId[]>(() => {
    const ids = (params.race ?? "").split(",").filter(isSortAlgorithmId)
    return ids.length >= 2 ? ids : DEFAULT_RACE
  }, [params.race])

  // Pin the seed in the URL so a shared link reproduces the same input.
  useEffect(() => {
    if (!params.seed && !params.data) setParams({ seed: String(seed) })
  }, [params.seed, params.data, seed, setParams])

  const customData = useMemo(
    () =>
      params.data ? parseNumberList(params.data, { min: 1, max: 999 }) : null,
    [params.data]
  )
  const input = useMemo(() => customData ?? generateArray(size, seed, preset), [
    customData,
    size,
    seed,
    preset,
  ])

  const [customText, setCustomText] = useState(params.data ?? "")
  const [customError, setCustomError] = useState<string | null>(null)

  const algo = SORT_ALGORITHM_BY_ID[algoId]
  const quizMode = params.quiz === "1"
  const quiz = useQuizScore()
  const frames = useMemo(() => {
    if (mode !== "visualize") return []
    const recorded = recordFrames(algo.run(input))
    return quizMode ? addQuizzes(recorded, sortQuiz, 3) : recorded
  }, [algo, input, mode, quizMode])
  const [initialStep] = useState(() => parseIntParam(params.step, 0, 0))
  const player = useFramePlayer(frames, {
    initialSpeed: 60,
    initialIndex: initialStep,
    quizMode,
    onFinish: () => markComplete(TOPIC_ID),
  })

  // Sync ?step= only while paused (avoids flooding history.replaceState).
  useEffect(() => {
    if (mode !== "visualize" || player.isPlaying) return
    setParams({ step: player.index > 0 ? String(player.index) : null })
  }, [mode, player.isPlaying, player.index, setParams])

  const update = (u: Record<string, string | null>) =>
    setParams({ step: null, ...u })

  const shuffle = () => {
    setCustomText("")
    setCustomError(null)
    update({ seed: String(randomSeed()), data: null })
  }

  const applyCustom = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customText.trim()) {
      setCustomError(null)
      update({ data: null })
      return
    }
    const parsed = parseNumberList(customText, { min: 1, max: 999 })
    if (!parsed) {
      setCustomError("Enter up to 100 whole numbers between 1 and 999.")
      return
    }
    setCustomError(null)
    update({ data: parsed.join(",") })
  }

  const toggleRace = (id: SortAlgorithmId) => {
    const next = raceIds.includes(id)
      ? raceIds.filter((x) => x !== id)
      : [...raceIds, id]
    update({ race: next.join(",") })
  }

  const state = player.frame?.state

  return (
    <div className="sorting-page">
      <div className="sorting-tabs" role="tablist" aria-label="Sorting modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            className="btn btn-outline-primary"
            onClick={() => update({ mode: m.id === "visualize" ? null : m.id })}
          >
            {m.label}
          </button>
        ))}
      </div>

      <form className="sorting-inputs" onSubmit={applyCustom}>
        {mode === "visualize" && (
          <div className="field">
            <label htmlFor="sort-algo">Algorithm</label>
            <select
              id="sort-algo"
              className="form-select form-select-sm"
              value={algoId}
              onChange={(e) => update({ algo: e.target.value })}
            >
              {SORT_ALGORITHMS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="sort-preset">Input</label>
          <select
            id="sort-preset"
            className="form-select form-select-sm"
            value={preset}
            disabled={Boolean(customData)}
            onChange={(e) => update({ preset: e.target.value })}
          >
            {ARRAY_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        {mode !== "complexity" && (
          <div className="field">
            <label htmlFor="sort-size">
              Size: {customData?.length ?? size}
            </label>
            <input
              id="sort-size"
              type="range"
              className="form-range"
              min={5}
              max={100}
              value={size}
              disabled={Boolean(customData)}
              onChange={(e) => update({ size: e.target.value })}
            />
          </div>
        )}
        <button
          type="button"
          className="btn btn-secondary btn-sm d-flex align-items-center gap-2"
          onClick={shuffle}
        >
          <FaRandom /> New array
        </button>
        {mode !== "complexity" && (
          <div className="field custom-field">
            <label htmlFor="sort-custom">Custom input (optional)</label>
            <div className="input-group input-group-sm">
              <input
                id="sort-custom"
                className={`form-control ${customError ? "is-invalid" : ""}`}
                placeholder="e.g. 42, 7, 19, 3, 88"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                aria-describedby={customError ? "sort-custom-error" : undefined}
              />
              <button type="submit" className="btn btn-outline-primary">
                Use
              </button>
            </div>
            {customError && (
              <div id="sort-custom-error" className="invalid-feedback">
                {customError}
              </div>
            )}
          </div>
        )}
      </form>

      {mode === "visualize" && (
        <>
          <FramePlayerControls
            player={player as never}
            idPrefix="sort"
            rightActions={
              <QuizToggle
                enabled={quizMode}
                score={quiz.score}
                onChange={(on) => {
                  quiz.reset()
                  update({ quiz: on ? "1" : null })
                }}
              />
            }
          />
          {player.pendingQuiz && (
            <QuizPrompt
              quiz={player.pendingQuiz}
              onAnswer={(id) => {
                const ok = player.answerQuiz(id)
                quiz.record(ok)
                return ok
              }}
              onContinue={player.play}
            />
          )}
          <div className="sorting-grid">
            <div>
              <SortBars state={state} maxValue={Math.max(1, ...input)} />
              <SortLegend />
            </div>
            <aside>
              <div className="sorting-stats">
                <div className="sorting-stat">
                  <div className="k">Comparisons</div>
                  <div className="v">{state?.comparisons ?? 0}</div>
                </div>
                <div className="sorting-stat">
                  <div className="k">Writes</div>
                  <div className="v">{state?.writes ?? 0}</div>
                </div>
              </div>
              <div className="sorting-info">
                <strong>{algo.name}</strong>
                <p className="mb-0 mt-1">{algo.summary}</p>
                <table>
                  <tbody>
                    <tr>
                      <td>Best / Avg / Worst</td>
                      <td>
                        {algo.best} / {algo.average} / {algo.worst}
                      </td>
                    </tr>
                    <tr>
                      <td>Extra space</td>
                      <td>{algo.space}</td>
                    </tr>
                    <tr>
                      <td>Stable</td>
                      <td>{algo.stable ? "Yes" : "No"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <PseudocodeViewer
                pseudocode={algo.pseudocode}
                title={algo.name}
                highlightedLine={player.frame?.line ?? -1}
              />
            </aside>
          </div>
        </>
      )}

      {mode === "race" && (
        <SortRace
          input={input}
          selected={raceIds}
          onToggle={toggleRace}
          onFinish={() => markComplete(TOPIC_ID)}
        />
      )}

      {mode === "complexity" && <ComplexityPanel preset={preset} seed={seed} />}
    </div>
  )
}

export default SortingVisualizer
