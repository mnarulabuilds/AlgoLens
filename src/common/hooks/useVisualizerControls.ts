import { useState, useCallback, useRef } from "react"

export default function useVisualizerControls(initialSpeed = 50) {
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed)
  const [highlightedLine, setHighlightedLine] = useState(-1)
  const stopRef = useRef(false)
  const stepResolverRef = useRef<(() => void) | null>(null)
  // Mirrors of state read inside `wait`. A running algorithm keeps the
  // `wait` it started with, so it must read live values from refs.
  const pausedRef = useRef(false)
  const speedRef = useRef(initialSpeed)

  const setPausedState = useCallback((value: boolean) => {
    pausedRef.current = value
    setIsPaused(value)
  }, [])

  const setSpeedState = useCallback((value: number) => {
    speedRef.current = value
    setSpeed(value)
  }, [])

  const start = useCallback(() => {
    setIsRunning(true)
    setPausedState(false)
    stopRef.current = false
  }, [setPausedState])

  const stop = useCallback(() => {
    stopRef.current = true
    setIsRunning(false)
    setPausedState(false)
    setHighlightedLine(-1)
    if (stepResolverRef.current) {
      stepResolverRef.current()
      stepResolverRef.current = null
    }
  }, [setPausedState])

  const pause = useCallback(() => {
    setPausedState(true)
  }, [setPausedState])

  const resume = useCallback(() => {
    setPausedState(false)
    if (stepResolverRef.current) {
      stepResolverRef.current()
      stepResolverRef.current = null
    }
  }, [setPausedState])

  const step = useCallback(() => {
    if (stepResolverRef.current) {
      stepResolverRef.current()
      stepResolverRef.current = null
    }
  }, [])

  const wait = useCallback(async (msOverride?: number) => {
    if (stopRef.current) throw new Error("ALGORITHM_STOPPED")

    const ms =
      msOverride !== undefined ? msOverride : (101 - speedRef.current) * 5

    if (pausedRef.current) {
      await new Promise<void>((resolve) => {
        stepResolverRef.current = resolve
      })
    } else {
      await new Promise((resolve) => setTimeout(resolve, ms))
      if (pausedRef.current) {
        await new Promise<void>((resolve) => {
          stepResolverRef.current = resolve
        })
      }
    }

    if (stopRef.current) {
      throw new Error("ALGORITHM_STOPPED")
    }
  }, [])

  return {
    isRunning,
    setIsRunning,
    isPaused,
    setIsPaused: setPausedState,
    speed,
    setSpeed: setSpeedState,
    highlightedLine,
    setHighlightedLine,
    stopRef,
    start,
    stop,
    pause,
    resume,
    step,
    wait,
  }
}
