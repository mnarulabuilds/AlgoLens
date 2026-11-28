import React from "react"
import { describe, it, expect, vi } from "vitest"
import {
  render,
  screen,
  fireEvent,
  renderHook,
  act,
} from "@testing-library/react"
import { addQuizzes, sortQuiz, dpQuiz } from "common/player/quiz"
import QuizPrompt, { QuizToggle, useQuizScore } from "common/player/QuizPrompt"
import { recordFrames } from "common/player/frames"
import type { Frame, FrameQuiz } from "common/player/frames"
import { SORT_ALGORITHM_BY_ID } from "common/algorithms/sorting"
import { lcs, coinChange } from "common/algorithms/dp"

describe("quiz helpers", () => {
  it("attaches sort quizzes with answers matching the next frame", () => {
    const frames = recordFrames(
      SORT_ALGORITHM_BY_ID.bubble.run([3, 1, 2, 5, 4])
    )
    const quizzed = addQuizzes(frames, sortQuiz, 1)
    const withQuiz = quizzed.map((f, i) => ({ f, i })).filter(({ f }) => f.quiz)
    expect(withQuiz.length).toBeGreaterThan(0)
    for (const { f, i } of withQuiz) {
      const moved = frames[i + 1].state.write.length > 0
      expect(f.quiz?.answerId).toBe(moved ? "move" : "stay")
    }
    expect(quizzed[quizzed.length - 1].quiz).toBeUndefined()
  })

  it("thins quizzes with `every`", () => {
    const frames = recordFrames(
      SORT_ALGORITHM_BY_ID.bubble.run([5, 4, 3, 2, 1])
    )
    const all = addQuizzes(frames, sortQuiz, 1).filter((f) => f.quiz).length
    const some = addQuizzes(frames, sortQuiz, 3).filter((f) => f.quiz).length
    expect(some).toBeLessThan(all)
    expect(some).toBe(Math.ceil(all / 3))
  })

  it("skips non-comparison frames for sorting", () => {
    const frames = recordFrames(SORT_ALGORITHM_BY_ID.counting.run([3, 1, 2]))
    expect(addQuizzes(frames, sortQuiz, 1).some((f) => f.quiz)).toBe(false)
  })

  it("asks for the next DP cell value with the right answer among options", () => {
    for (const frames of [
      recordFrames(lcs("ABCB", "BDCA")),
      recordFrames(coinChange([4, 6], 9)),
    ]) {
      const quizzed = addQuizzes(frames, dpQuiz, 1)
      const qs = quizzed.map((f, i) => ({ f, i })).filter(({ f }) => f.quiz)
      expect(qs.length).toBeGreaterThan(0)
      for (const { f, i } of qs) {
        const [r, c] = frames[i + 1].state.current!
        expect(f.quiz!.answerId).toBe(String(frames[i + 1].state.table[r][c]))
        expect(f.quiz!.options.map((o) => o.id)).toContain(f.quiz!.answerId)
        expect(f.quiz!.options.length).toBeGreaterThanOrEqual(3)
        expect(new Set(f.quiz!.options.map((o) => o.id)).size).toBe(
          f.quiz!.options.length
        )
      }
    }
  })
})

const quiz: FrameQuiz = {
  question: "Which?",
  options: [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta" },
  ],
  answerId: "b",
  explanation: "Because beta.",
}

describe("QuizPrompt", () => {
  it("shows feedback for a wrong answer and continues", () => {
    const onAnswer = vi.fn(() => false)
    const onContinue = vi.fn()
    render(
      <QuizPrompt quiz={quiz} onAnswer={onAnswer} onContinue={onContinue} />
    )
    fireEvent.click(screen.getByText("Alpha"))
    expect(screen.getByText("❌ Not quite.")).toBeInTheDocument()
    expect(screen.getByText(/Because beta/)).toBeInTheDocument()
    expect(screen.getByText("Beta")).toHaveClass("is-correct")
    expect(screen.getByText("Alpha")).toHaveClass("is-wrong")
    fireEvent.click(screen.getByText("Continue"))
    expect(onAnswer).toHaveBeenCalledWith("a")
    expect(onContinue).toHaveBeenCalled()
  })

  it("shows success for the right answer", () => {
    render(
      <QuizPrompt
        quiz={quiz}
        onAnswer={() => true}
        onContinue={() => undefined}
      />
    )
    fireEvent.click(screen.getByText("Beta"))
    expect(screen.getByText("✅ Correct!")).toBeInTheDocument()
  })
})

describe("QuizToggle and score", () => {
  it("toggles and shows score", () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <QuizToggle
        enabled={false}
        onChange={onChange}
        score={{ correct: 0, total: 0 }}
      />
    )
    fireEvent.click(screen.getByLabelText("Quiz me"))
    expect(onChange).toHaveBeenCalledWith(true)
    rerender(
      <QuizToggle
        enabled
        onChange={onChange}
        score={{ correct: 2, total: 3 }}
      />
    )
    expect(screen.getByText("2/3")).toBeInTheDocument()
  })

  it("tracks score", () => {
    const { result } = renderHook(() => useQuizScore())
    act(() => result.current.record(true))
    act(() => result.current.record(false))
    expect(result.current.score).toEqual({ correct: 1, total: 2 })
    act(() => result.current.reset())
    expect(result.current.score).toEqual({ correct: 0, total: 0 })
  })
})

// Keep type import used.
export type _F = Frame<number>
