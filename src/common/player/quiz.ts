import type { Frame, FrameQuiz } from "./frames"
import type { SortState } from "common/algorithms/sorting"
import type { DPState } from "common/algorithms/dp"

/**
 * Attaches quizzes to frames. `make` sees the current frame and the one
 * after it, and returns a question about what happens next (or undefined).
 * Only every `every`-th eligible frame gets a quiz, to keep pacing sane.
 */
export function addQuizzes<S>(
  frames: Frame<S>[],
  make: (current: Frame<S>, next: Frame<S>) => FrameQuiz | undefined,
  every = 4
): Frame<S>[] {
  let eligible = 0
  return frames.map((f, i) => {
    const next = frames[i + 1]
    if (!next) return f
    const quiz = make(f, next)
    if (!quiz) return f
    eligible++
    return eligible % every === 1 || every === 1 ? { ...f, quiz } : f
  })
}

/** Sorting: at each comparison, ask whether the next step writes/swaps. */
export function sortQuiz(
  current: Frame<SortState>,
  next: Frame<SortState>
): FrameQuiz | undefined {
  const pair = current.state.compare
  if (pair.length !== 2) return undefined
  const [i, j] = pair
  const a = current.state.array[i]
  const b = current.state.array[j]
  const moves = next.state.write.length > 0
  return {
    question: `Comparing ${a} (index ${i}) and ${b} (index ${j}). What happens next?`,
    options: [
      { id: "move", label: "Something gets swapped / written" },
      { id: "stay", label: "Nothing moves yet" },
    ],
    answerId: moves ? "move" : "stay",
    explanation: next.note,
  }
}

/** DP: before a cell is filled, ask for its value. */
export function dpQuiz(
  current: Frame<DPState>,
  next: Frame<DPState>
): FrameQuiz | undefined {
  const cell = next.state.current
  if (!cell || next.state.deps.length === 0) return undefined
  const [r, c] = cell
  const value = next.state.table[r][c]
  if (value === null || current.state.table[r][c] !== null) return undefined
  const candidates = new Set<number>([value])
  for (const [dr, dc] of next.state.deps) {
    const v = next.state.table[dr][dc]
    if (v !== null) candidates.add(v).add(v + 1)
  }
  candidates.add(value + 1)
  if (value > 0) candidates.add(value - 1)
  for (let extra = 2; candidates.size < 3; extra++)
    candidates.add(value + extra)
  const options = [...candidates]
    .filter((v) => v >= -1)
    .slice(0, 4)
    .sort((x, y) => x - y)
  if (!options.includes(value)) options[options.length - 1] = value
  const label = (v: number) => (v === -1 ? "∞ (impossible)" : String(v))
  return {
    question: `What value goes in row “${next.state.rowLabels[r]}”, column “${next.state.colLabels[c]}”?`,
    options: options.map((v) => ({ id: String(v), label: label(v) })),
    answerId: String(value),
    explanation: next.note,
  }
}
