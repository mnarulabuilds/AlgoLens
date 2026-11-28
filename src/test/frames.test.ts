import { describe, it, expect } from "vitest"
import {
  recordFrames,
  clampIndex,
  speedToDelay,
  FrameLimitError,
} from "common/player/frames"
import type { FrameGenerator } from "common/player/frames"

function* count(n: number): FrameGenerator<number> {
  for (let i = 0; i < n; i++) yield { state: i, line: i % 2 }
}

describe("frames", () => {
  it("records every frame from a generator", () => {
    const frames = recordFrames(count(5))
    expect(frames.map((f) => f.state)).toEqual([0, 1, 2, 3, 4])
  })

  it("throws when a generator exceeds the frame limit", () => {
    expect(() => recordFrames(count(20), 10)).toThrow(FrameLimitError)
  })

  it("clamps indices", () => {
    expect(clampIndex(-3, 10)).toBe(0)
    expect(clampIndex(42, 10)).toBe(9)
    expect(clampIndex(3.7, 10)).toBe(3)
    expect(clampIndex(5, 0)).toBe(0)
    expect(clampIndex(Number.NaN, 10)).toBe(0)
  })

  it("maps speed to a decreasing delay", () => {
    expect(speedToDelay(1)).toBe(1000)
    expect(speedToDelay(100)).toBeLessThan(10)
    expect(speedToDelay(50)).toBeLessThan(speedToDelay(20))
    expect(speedToDelay(500)).toBe(speedToDelay(100))
  })
})
