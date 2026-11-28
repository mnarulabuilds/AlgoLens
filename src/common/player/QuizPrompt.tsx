import React, { useEffect, useRef, useState } from "react"
import type { FrameQuiz } from "./frames"

type QuizPromptProps = {
  quiz: FrameQuiz
  onAnswer: (optionId: string) => boolean
  onContinue: () => void
}

/** Inline "predict the next step" card. */
const QuizPrompt = ({ quiz, onAnswer, onContinue }: QuizPromptProps) => {
  const [picked, setPicked] = useState<string | null>(null)
  const headingRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    setPicked(null)
    headingRef.current?.focus()
  }, [quiz])

  return (
    <section className="quiz-prompt" aria-label="Predict the next step">
      <p className="quiz-question" ref={headingRef} tabIndex={-1}>
        🤔 {quiz.question}
      </p>
      <div className="quiz-options">
        {quiz.options.map((o) => {
          const state =
            picked === null
              ? ""
              : o.id === quiz.answerId
              ? "is-correct"
              : o.id === picked
              ? "is-wrong"
              : ""
          return (
            <button
              key={o.id}
              type="button"
              className={`btn btn-outline-primary quiz-option ${state}`}
              disabled={picked !== null}
              onClick={() => setPicked(o.id)}
            >
              {o.label}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <div className="quiz-feedback" role="status">
          <strong>
            {picked === quiz.answerId ? "✅ Correct!" : "❌ Not quite."}
          </strong>{" "}
          {quiz.explanation}
          <button
            type="button"
            className="btn btn-primary btn-sm ms-2"
            onClick={() => {
              onAnswer(picked)
              onContinue()
            }}
          >
            Continue
          </button>
        </div>
      )}
    </section>
  )
}

export default QuizPrompt

/** Tracks quiz score alongside a player. */
export function useQuizScore() {
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const record = (correct: boolean) =>
    setScore((s) => ({
      correct: s.correct + (correct ? 1 : 0),
      total: s.total + 1,
    }))
  const reset = () => setScore({ correct: 0, total: 0 })
  return { score, record, reset }
}

type QuizToggleProps = {
  enabled: boolean
  onChange: (enabled: boolean) => void
  score: { correct: number; total: number }
  id?: string
}

export const QuizToggle = ({
  enabled,
  onChange,
  score,
  id = "quiz-toggle",
}: QuizToggleProps) => (
  <div className="quiz-toggle">
    <div className="form-check form-switch mb-0">
      <input
        id={id}
        type="checkbox"
        className="form-check-input"
        checked={enabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label className="form-check-label" htmlFor={id}>
        Quiz me
      </label>
    </div>
    {enabled && score.total > 0 && (
      <span className="quiz-score" aria-live="polite">
        {score.correct}/{score.total}
      </span>
    )}
  </div>
)
