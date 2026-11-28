import { describe, it, expect } from "vitest"
import {
  lcs,
  editDistance,
  knapsack,
  coinChange,
  lis,
  DP_INFO,
} from "common/algorithms/dp"
import type { DPState } from "common/algorithms/dp"
import { recordFrames } from "common/player/frames"
import type { Frame } from "common/player/frames"

const last = (frames: Frame<DPState>[]) => frames[frames.length - 1].state

function checkFrames(frames: Frame<DPState>[], lines: number) {
  for (const f of frames) {
    expect(f.line).toBeGreaterThanOrEqual(0)
    expect(f.line).toBeLessThan(lines)
    expect(f.note).toBeTruthy()
  }
}

describe("DP algorithms", () => {
  it("LCS", () => {
    const frames = recordFrames(lcs("ABCBDAB", "BDCABA"))
    const s = last(frames)
    expect(s.table[7][6]).toBe(4)
    expect(s.answer).toMatch(/LCS length 4/)
    expect(s.path.length).toBeGreaterThan(0)
    checkFrames(frames, DP_INFO.lcs.pseudocode.length)
    expect(last(recordFrames(lcs("", "abc"))).answer).toBe('LCS length 0: ""')
  })

  it("edit distance", () => {
    const frames = recordFrames(editDistance("kitten", "sitting"))
    const s = last(frames)
    expect(s.table[6][7]).toBe(3)
    expect(s.answer).toContain("Distance 3")
    expect(s.answer).toContain("replace 'k'→'s'")
    expect(s.answer).toContain("insert 'g'")
    checkFrames(frames, DP_INFO.editDistance.pseudocode.length)
    expect(last(recordFrames(editDistance("abc", "abc"))).answer).toBe(
      "Distance 0"
    )
    expect(last(recordFrames(editDistance("abc", ""))).answer).toContain(
      "delete"
    )
  })

  it("0/1 knapsack", () => {
    const frames = recordFrames(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))
    const s = last(frames)
    expect(s.table[4][7]).toBe(9)
    expect(s.answer).toBe("Best value 9 using items 2, 3")
    checkFrames(frames, DP_INFO.knapsack.pseudocode.length)
    expect(last(recordFrames(knapsack([10], [5], 3))).answer).toContain("none")
  })

  it("coin change beats greedy", () => {
    const frames = recordFrames(coinChange([1, 3, 4], 6))
    const s = last(frames)
    expect(s.table[0][6]).toBe(2)
    expect(s.answer).toBe("2 coins: 3 + 3 = 6")
    checkFrames(frames, DP_INFO.coinChange.pseudocode.length)
    const impossible = last(recordFrames(coinChange([4, 6], 7)))
    expect(impossible.answer).toBe("Amount 7 cannot be made")
    expect(impossible.table[0][5]).toBe(-1)
  })

  it("LIS", () => {
    const frames = recordFrames(lis([10, 9, 2, 5, 3, 7, 101, 18]))
    const s = last(frames)
    expect(Math.max(...(s.table[1] as number[]))).toBe(4)
    expect(s.answer).toBe("LIS length 4: [2, 5, 7, 101]")
    checkFrames(frames, DP_INFO.lis.pseudocode.length)
    expect(last(recordFrames(lis([]))).answer).toBe("Empty input")
  })

  it("never exposes later values in earlier frames", () => {
    const frames = recordFrames(lcs("AB", "BA"))
    const firstFilled = frames.findIndex((f) => f.state.current)
    const before = frames[firstFilled - 1].state.table
    expect(before[2][2]).toBeNull()
  })
})
