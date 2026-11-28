/**
 * Frame-based playback model.
 *
 * An algorithm is written as a generator that yields a `Frame` for every
 * observable step. The frames are recorded up-front, so a player can move
 * forwards, backwards, or jump to any step without re-running the algorithm.
 */

export type QuizOption = { id: string; label: string }

/** Optional "predict the next step" prompt attached to a frame. */
export type FrameQuiz = {
  question: string
  options: QuizOption[]
  answerId: string
  explanation?: string
}

export type Frame<S> = {
  state: S
  /** Zero-based pseudocode line to highlight. */
  line?: number
  /** Short human-readable narration, announced to screen readers. */
  note?: string
  /** Quiz to show before advancing past this frame (quiz mode only). */
  quiz?: FrameQuiz
}

export type FrameGenerator<S> = Generator<Frame<S>, void, undefined>

export const DEFAULT_MAX_FRAMES = 50_000

export class FrameLimitError extends Error {
  constructor(limit: number) {
    super(`Algorithm produced more than ${limit} frames`)
    this.name = "FrameLimitError"
  }
}

/** Runs a generator to completion and returns every frame it produced. */
export function recordFrames<S>(
  gen: FrameGenerator<S>,
  maxFrames: number = DEFAULT_MAX_FRAMES
): Frame<S>[] {
  const frames: Frame<S>[] = []
  for (const frame of gen) {
    frames.push(frame)
    if (frames.length > maxFrames) throw new FrameLimitError(maxFrames)
  }
  return frames
}

/** Clamp a frame index into [0, length - 1]. */
export function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0
  if (!Number.isFinite(index)) return 0
  return Math.min(Math.max(Math.trunc(index), 0), length - 1)
}

/** Milliseconds between frames for a 1..100 speed slider. */
export function speedToDelay(speed: number): number {
  const s = Math.min(Math.max(speed, 1), 100)
  // 1 → ~1000ms, 50 → ~100ms, 100 → ~4ms (exponential feels natural).
  return Math.round(1000 * Math.pow(0.004, (s - 1) / 99))
}
