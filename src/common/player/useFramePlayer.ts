import { useCallback, useEffect, useRef, useState } from "react"
import { Frame, clampIndex, speedToDelay } from "./frames"

export type FramePlayerOptions = {
  initialSpeed?: number
  initialIndex?: number
  /** Called once when playback reaches the final frame. */
  onFinish?: () => void
  /** Called whenever the current index changes (e.g. to sync the URL). */
  onIndexChange?: (index: number) => void
  /** When true, playback stops on frames carrying a quiz. */
  quizMode?: boolean
}

export type FramePlayer<S> = {
  frames: Frame<S>[]
  index: number
  frame: Frame<S> | undefined
  total: number
  isPlaying: boolean
  atStart: boolean
  atEnd: boolean
  speed: number
  setSpeed: (speed: number) => void
  play: () => void
  pause: () => void
  toggle: () => void
  stepForward: () => void
  stepBack: () => void
  seek: (index: number) => void
  reset: () => void
  /** Quiz waiting for an answer at the current frame, if any. */
  pendingQuiz: Frame<S>["quiz"] | undefined
  answerQuiz: (optionId: string) => boolean
}

export default function useFramePlayer<S>(
  frames: Frame<S>[],
  options: FramePlayerOptions = {}
): FramePlayer<S> {
  const {
    initialSpeed = 50,
    initialIndex = 0,
    onFinish,
    onIndexChange,
    quizMode = false,
  } = options

  const total = frames.length
  const [index, setIndex] = useState(() => clampIndex(initialIndex, total))
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed)
  const [answered, setAnswered] = useState<Set<number>>(() => new Set())

  const onFinishRef = useRef(onFinish)
  const onIndexChangeRef = useRef(onIndexChange)
  useEffect(() => {
    onFinishRef.current = onFinish
    onIndexChangeRef.current = onIndexChange
  })

  // New recording → back to the start (or the requested initial index).
  const framesRef = useRef(frames)
  useEffect(() => {
    if (framesRef.current === frames) return
    framesRef.current = frames
    setIndex(0)
    setIsPlaying(false)
    setAnswered(new Set())
  }, [frames])

  const lastReported = useRef(index)
  const indexRef = useRef(index)
  indexRef.current = index
  useEffect(() => {
    const start = clampIndex(initialIndex, frames.length)
    if (frames.length > 1 && start === frames.length - 1) {
      onFinishRef.current?.()
    }
  }, [])
  useEffect(() => {
    if (lastReported.current === index) return
    lastReported.current = index
    onIndexChangeRef.current?.(index)
  }, [index])

  const quizAt = useCallback(
    (i: number) => (quizMode && !answered.has(i) ? frames[i]?.quiz : undefined),
    [quizMode, answered, frames]
  )

  const pendingQuiz = quizAt(index)

  useEffect(() => {
    if (!isPlaying) return
    if (index >= total - 1) {
      setIsPlaying(false)
      onFinishRef.current?.()
      return
    }
    if (pendingQuiz) {
      setIsPlaying(false)
      return
    }
    const id = setTimeout(() => setIndex((i) => i + 1), speedToDelay(speed))
    return () => clearTimeout(id)
  }, [isPlaying, index, total, speed, pendingQuiz])

  const play = useCallback(() => {
    if (total === 0) return
    setIndex((i) => (i >= total - 1 ? 0 : i))
    setIsPlaying(true)
  }, [total])
  const pause = useCallback(() => setIsPlaying(false), [])
  const toggle = useCallback(() => {
    if (isPlaying) setIsPlaying(false)
    else play()
  }, [isPlaying, play])

  const stepForward = useCallback(() => {
    setIsPlaying(false)
    if (quizAt(index)) return
    const prev = indexRef.current
    const next = clampIndex(prev + 1, total)
    setIndex(next)
    if (total > 0 && next === total - 1 && prev !== next) {
      onFinishRef.current?.()
    }
  }, [total, quizAt, index])

  const stepBack = useCallback(() => {
    setIsPlaying(false)
    setIndex((i) => clampIndex(i - 1, total))
  }, [total])

  const seek = useCallback(
    (i: number) => {
      setIsPlaying(false)
      const prev = indexRef.current
      const next = clampIndex(i, total)
      setIndex(next)
      if (total > 0 && next === total - 1 && prev !== next) {
        onFinishRef.current?.()
      }
    },
    [total]
  )

  const reset = useCallback(() => {
    setIsPlaying(false)
    setIndex(0)
    setAnswered(new Set())
  }, [])

  const answerQuiz = useCallback(
    (optionId: string) => {
      const quiz = frames[index]?.quiz
      if (!quiz) return false
      const correct = quiz.answerId === optionId
      setAnswered((prev) => new Set(prev).add(index))
      return correct
    },
    [frames, index]
  )

  return {
    frames,
    index,
    frame: frames[index],
    total,
    isPlaying,
    atStart: index === 0,
    atEnd: total === 0 || index >= total - 1,
    speed,
    setSpeed,
    play,
    pause,
    toggle,
    stepForward,
    stepBack,
    seek,
    reset,
    pendingQuiz,
    answerQuiz,
  }
}
