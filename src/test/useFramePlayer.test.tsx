import React from "react"
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  renderHook,
  act,
  render,
  screen,
  fireEvent,
} from "@testing-library/react"
import useFramePlayer from "common/player/useFramePlayer"
import FramePlayerControls from "common/player/FramePlayerControls"
import type { Frame } from "common/player/frames"

const makeFrames = (n: number): Frame<number>[] =>
  Array.from({ length: n }, (_, i) => ({ state: i, note: `step ${i}` }))

describe("useFramePlayer", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("steps forward and back within bounds", () => {
    const frames = makeFrames(3)
    const { result } = renderHook(() => useFramePlayer(frames))
    expect(result.current.index).toBe(0)
    expect(result.current.atStart).toBe(true)
    act(() => result.current.stepBack())
    expect(result.current.index).toBe(0)
    act(() => result.current.stepForward())
    act(() => result.current.stepForward())
    act(() => result.current.stepForward())
    expect(result.current.index).toBe(2)
    expect(result.current.atEnd).toBe(true)
    act(() => result.current.stepBack())
    expect(result.current.frame?.state).toBe(1)
  })

  it("plays to the end and calls onFinish once", () => {
    const frames = makeFrames(4)
    const onFinish = vi.fn()
    const { result } = renderHook(() =>
      useFramePlayer(frames, { initialSpeed: 100, onFinish })
    )
    act(() => result.current.play())
    expect(result.current.isPlaying).toBe(true)
    for (let i = 0; i < 10; i++) {
      act(() => {
        vi.advanceTimersByTime(50)
      })
    }
    expect(result.current.index).toBe(3)
    expect(result.current.isPlaying).toBe(false)
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it("replays from the start when play is pressed at the end", () => {
    const frames = makeFrames(3)
    const { result } = renderHook(() => useFramePlayer(frames))
    act(() => result.current.seek(2))
    act(() => result.current.toggle())
    expect(result.current.index).toBe(0)
    expect(result.current.isPlaying).toBe(true)
    act(() => result.current.toggle())
    expect(result.current.isPlaying).toBe(false)
  })

  it("honours initialIndex, seek clamping and reports index changes", () => {
    const frames = makeFrames(10)
    const onIndexChange = vi.fn()
    const { result } = renderHook(() =>
      useFramePlayer(frames, { initialIndex: 4, onIndexChange })
    )
    expect(result.current.index).toBe(4)
    act(() => result.current.seek(99))
    expect(result.current.index).toBe(9)
    expect(onIndexChange).toHaveBeenLastCalledWith(9)
    act(() => result.current.reset())
    expect(result.current.index).toBe(0)
  })

  it("calls onFinish when seeking to the last frame", () => {
    const frames = makeFrames(4)
    const onFinish = vi.fn()
    const { result } = renderHook(() => useFramePlayer(frames, { onFinish }))
    act(() => result.current.seek(2))
    expect(onFinish).not.toHaveBeenCalled()
    act(() => result.current.seek(3))
    expect(onFinish).toHaveBeenCalledTimes(1)
    act(() => result.current.seek(3))
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it("resets when given a new recording", () => {
    let frames = makeFrames(5)
    const { result, rerender } = renderHook(() => useFramePlayer(frames))
    act(() => result.current.seek(3))
    frames = makeFrames(6)
    rerender()
    expect(result.current.index).toBe(0)
    expect(result.current.total).toBe(6)
  })

  it("stops on quiz frames in quiz mode until answered", () => {
    const frames: Frame<number>[] = [
      { state: 0 },
      {
        state: 1,
        quiz: {
          question: "Next?",
          options: [
            { id: "a", label: "A" },
            { id: "b", label: "B" },
          ],
          answerId: "b",
        },
      },
      { state: 2 },
    ]
    const { result } = renderHook(() =>
      useFramePlayer(frames, { quizMode: true, initialSpeed: 100 })
    )
    act(() => result.current.stepForward())
    expect(result.current.pendingQuiz?.question).toBe("Next?")
    act(() => result.current.stepForward())
    expect(result.current.index).toBe(1)
    act(() => result.current.play())
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(result.current.isPlaying).toBe(false)
    let correct = true
    act(() => {
      correct = result.current.answerQuiz("a")
    })
    expect(correct).toBe(false)
    expect(result.current.pendingQuiz).toBeUndefined()
    act(() => result.current.stepForward())
    expect(result.current.index).toBe(2)
  })

  it("answerQuiz returns false when no quiz is present", () => {
    const { result } = renderHook(() => useFramePlayer(makeFrames(2)))
    let r = true
    act(() => {
      r = result.current.answerQuiz("x")
    })
    expect(r).toBe(false)
  })

  it("calls onFinish when opened on the last frame", () => {
    const onFinish = vi.fn()
    renderHook(() =>
      useFramePlayer(makeFrames(4), { initialIndex: 3, onFinish })
    )
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it("does nothing when there are no frames", () => {
    const { result } = renderHook(() => useFramePlayer<number>([]))
    act(() => result.current.play())
    expect(result.current.isPlaying).toBe(false)
    expect(result.current.atEnd).toBe(true)
  })
})

function Harness({ n = 5 }: { n?: number }) {
  const frames = React.useMemo(() => makeFrames(n), [n])
  const player = useFramePlayer(frames)
  return (
    <>
      <FramePlayerControls
        player={player as never}
        leftActions={<span>left</span>}
        rightActions={<span>right</span>}
      />
      <output data-testid="idx">{player.index}</output>
    </>
  )
}

describe("FramePlayerControls", () => {
  it("renders transport controls and narration", () => {
    render(<Harness />)
    expect(
      screen.getByRole("group", { name: "Playback controls" })
    ).toBeInTheDocument()
    expect(screen.getByText("1 / 5")).toBeInTheDocument()
    expect(screen.getByText("step 0")).toBeInTheDocument()
    expect(screen.getByText("left")).toBeInTheDocument()
    expect(screen.getByText("right")).toBeInTheDocument()
  })

  it("supports buttons, scrubbing and keyboard shortcuts", () => {
    render(<Harness />)
    fireEvent.click(screen.getByLabelText("Next step"))
    expect(screen.getByTestId("idx").textContent).toBe("1")
    fireEvent.click(screen.getByLabelText("Last step"))
    expect(screen.getByTestId("idx").textContent).toBe("4")
    fireEvent.click(screen.getByLabelText("Previous step"))
    expect(screen.getByTestId("idx").textContent).toBe("3")
    fireEvent.click(screen.getByLabelText("First step"))
    expect(screen.getByTestId("idx").textContent).toBe("0")

    fireEvent.change(screen.getByLabelText("Timeline"), {
      target: { value: "2" },
    })
    expect(screen.getByTestId("idx").textContent).toBe("2")

    fireEvent.keyDown(window, { key: "ArrowRight" })
    expect(screen.getByTestId("idx").textContent).toBe("3")
    fireEvent.keyDown(window, { key: "ArrowLeft" })
    expect(screen.getByTestId("idx").textContent).toBe("2")
    fireEvent.keyDown(window, { key: "End" })
    expect(screen.getByTestId("idx").textContent).toBe("4")
    fireEvent.keyDown(window, { key: "Home" })
    expect(screen.getByTestId("idx").textContent).toBe("0")
    fireEvent.keyDown(window, { key: " " })
    expect(screen.getByLabelText("Pause")).toBeInTheDocument()
    fireEvent.keyDown(window, { key: "x" })
    fireEvent.keyDown(window, { key: "ArrowRight", ctrlKey: true })

    fireEvent.change(screen.getByLabelText(/Speed/), {
      target: { value: "80" },
    })
    expect(screen.getByText("Speed: 80")).toBeInTheDocument()
  })

  it("ignores shortcuts while typing", () => {
    render(
      <>
        <Harness />
        <input aria-label="typing" />
      </>
    )
    fireEvent.keyDown(screen.getByLabelText("typing"), { key: "ArrowRight" })
    expect(screen.getByTestId("idx").textContent).toBe("0")
  })
})
