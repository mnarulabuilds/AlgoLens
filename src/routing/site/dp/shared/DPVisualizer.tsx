import React, { useEffect, useMemo, useState } from "react"
import PseudocodeViewer from "common/components/PseudocodeViewer"
import DPTable, { DPLegend } from "common/components/DPTable"
import {
  useVisualizerParams,
  parseIntParam,
} from "common/hooks/useVisualizerParams"
import { useUser } from "common/context/UserContext"
import {
  recordFrames,
  useFramePlayer,
  FramePlayerControls,
  addQuizzes,
  dpQuiz,
  QuizPrompt,
  QuizToggle,
  useQuizScore,
} from "common/player"
import type { FrameGenerator } from "common/player"
import { DP_INFO } from "common/algorithms/dp"
import type { DPAlgorithmId, DPState } from "common/algorithms/dp"
import "./DPVisualizer.module.scss"

export type DPField = {
  key: string
  label: string
  defaultValue: string
  placeholder?: string
  /** Returns an error message, or null when valid. */
  validate: (value: string) => string | null
}

export type DPConfig = {
  id: DPAlgorithmId
  topicId: string
  fields: DPField[]
  build: (values: Record<string, string>) => FrameGenerator<DPState>
  /** Optional named examples to fill the inputs. */
  examples?: { label: string; values: Record<string, string> }[]
}

export const validators = {
  word: (max = 12) => (v: string) =>
    v.length === 0
      ? "Enter at least one character."
      : v.length > max
      ? `Keep it to ${max} characters or fewer.`
      : null,
  numbers: (opts: { min?: number; max?: number; maxLen?: number } = {}) => (
    v: string
  ) => {
    const { min = 0, max = 999, maxLen = 12 } = opts
    const parts = v.split(/[\s,;]+/).filter(Boolean)
    if (parts.length === 0) return "Enter at least one number."
    if (parts.length > maxLen) return `Use at most ${maxLen} numbers.`
    const ok = parts.every((p) => {
      const n = Number(p)
      return Number.isInteger(n) && n >= min && n <= max
    })
    return ok ? null : `Whole numbers between ${min} and ${max} only.`
  },
  int: (min: number, max: number) => (v: string) => {
    const n = Number(v)
    return Number.isInteger(n) && n >= min && n <= max
      ? null
      : `Enter a whole number from ${min} to ${max}.`
  },
}

export const toNumbers = (v: string) =>
  v
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number)

const DPVisualizer = ({ config }: { config: DPConfig }) => {
  const { markComplete } = useUser()
  const info = DP_INFO[config.id]
  const defaults = useMemo(
    () => Object.fromEntries(config.fields.map((f) => [f.key, f.defaultValue])),
    [config.fields]
  )
  const [params, setParams] = useVisualizerParams(defaults)

  // Committed values come from the URL; drafts are what the user is typing.
  // Keyed by value so unrelated param changes (e.g. ?step=) keep the
  // same object and do not re-record frames.
  const committedKey = config.fields
    .map((f) => {
      const v = params[f.key] ?? f.defaultValue
      return f.validate(v) ? f.defaultValue : v
    })
    .join("\u0000")
  const committed = useMemo(() => {
    const vals = committedKey.split("\u0000")
    return Object.fromEntries(
      config.fields.map((f, i) => [f.key, vals[i]])
    ) as Record<string, string>
  }, [committedKey, config.fields])

  const [drafts, setDrafts] = useState(committed)
  const [errors, setErrors] = useState<Record<string, string | null>>({})
  useEffect(() => setDrafts(committed), [committed])

  const quizMode = params.quiz === "1"
  const quiz = useQuizScore()
  const frames = useMemo(() => {
    const recorded = recordFrames(config.build(committed))
    return quizMode ? addQuizzes(recorded, dpQuiz, 3) : recorded
  }, [config, committed, quizMode])
  const [initialStep] = useState(() => parseIntParam(params.step, 0, 0))
  const player = useFramePlayer(frames, {
    initialSpeed: 45,
    initialIndex: initialStep,
    quizMode,
    onFinish: () => markComplete(config.topicId),
  })

  useEffect(() => {
    if (player.isPlaying) return
    setParams({ step: player.index > 0 ? String(player.index) : null })
  }, [player.isPlaying, player.index, setParams])

  const apply = (e?: React.FormEvent, values = drafts) => {
    e?.preventDefault()
    const errs: Record<string, string | null> = {}
    let bad = false
    for (const f of config.fields) {
      errs[f.key] = f.validate(values[f.key].trim())
      if (errs[f.key]) bad = true
    }
    setErrors(errs)
    if (bad) return
    const update: Record<string, string | null> = { step: null }
    for (const f of config.fields) {
      const v = values[f.key].trim()
      update[f.key] = v === f.defaultValue ? null : v
    }
    setParams(update)
  }

  const state = player.frame?.state

  return (
    <div className="dp-page">
      <form className="dp-inputs" onSubmit={apply} noValidate>
        {config.fields.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={`dp-${f.key}`}>{f.label}</label>
            <input
              id={`dp-${f.key}`}
              className={`form-control form-control-sm ${
                errors[f.key] ? "is-invalid" : ""
              }`}
              value={drafts[f.key] ?? ""}
              placeholder={f.placeholder}
              onChange={(e) =>
                setDrafts((d) => ({ ...d, [f.key]: e.target.value }))
              }
              aria-describedby={errors[f.key] ? `dp-${f.key}-err` : undefined}
            />
            {errors[f.key] && (
              <div id={`dp-${f.key}-err`} className="invalid-feedback">
                {errors[f.key]}
              </div>
            )}
          </div>
        ))}
        <button type="submit" className="btn btn-primary btn-sm">
          Run
        </button>
        {config.examples?.map((ex) => (
          <button
            key={ex.label}
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => {
              const values = { ...drafts, ...ex.values }
              setDrafts(values)
              apply(undefined, values)
            }}
          >
            {ex.label}
          </button>
        ))}
      </form>

      <FramePlayerControls
        player={player as never}
        idPrefix="dp"
        rightActions={
          <QuizToggle
            enabled={quizMode}
            score={quiz.score}
            onChange={(on) => {
              quiz.reset()
              setParams({ quiz: on ? "1" : null, step: null })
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

      <div className="dp-grid">
        <div>
          <DPTable state={state} caption={`${info.name} table`} />
          <DPLegend />
          {state?.answer && (
            <p className="dp-answer" role="status">
              {state.answer}
            </p>
          )}
        </div>
        <aside>
          <div className="dp-info">
            <strong>{info.name}</strong>
            <p className="mb-2 mt-1">{info.summary}</p>
            <div className="dp-recurrence">
              <span className="k">Recurrence</span>
              <code>{info.recurrence}</code>
            </div>
            <div className="dp-recurrence">
              <span className="k">Complexity</span>
              <code>{info.complexity}</code>
            </div>
          </div>
          <PseudocodeViewer
            pseudocode={info.pseudocode}
            title={info.name}
            highlightedLine={player.frame?.line ?? -1}
          />
        </aside>
      </div>
    </div>
  )
}

export default DPVisualizer
