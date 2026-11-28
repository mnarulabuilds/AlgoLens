import { describe, it, expect } from "vitest"
import {
  SORT_ALGORITHMS,
  SORT_ALGORITHM_BY_ID,
  isSortAlgorithmId,
  measureSort,
} from "common/algorithms/sorting"
import { recordFrames } from "common/player/frames"
import { generateArray } from "common/helpers/random"

const inputs: number[][] = [
  [],
  [7],
  [2, 1],
  [5, 1, 4, 2, 8, 0, 9, 3],
  [3, 3, 1, 1, 2, 2],
  generateArray(60, 11),
  generateArray(40, 12, "reversed"),
  generateArray(40, 13, "nearly-sorted"),
  generateArray(40, 14, "few-unique"),
  [100, 250, 5, 999, 42],
]

describe("sorting algorithms", () => {
  for (const algo of SORT_ALGORITHMS) {
    describe(algo.name, () => {
      it("sorts every input correctly", () => {
        for (const input of inputs) {
          const frames = recordFrames(algo.run(input))
          const last = frames[frames.length - 1]
          expect(last.state.array).toEqual([...input].sort((a, b) => a - b))
        }
      })

      it("does not mutate its input", () => {
        const input = [3, 1, 2]
        recordFrames(algo.run(input))
        expect(input).toEqual([3, 1, 2])
      })

      it("emits valid pseudocode lines and monotonic counters", () => {
        const frames = recordFrames(algo.run(generateArray(25, 99)))
        let prevC = 0
        let prevW = 0
        for (const f of frames) {
          if (f.line !== undefined) {
            expect(f.line).toBeGreaterThanOrEqual(0)
            expect(f.line).toBeLessThan(algo.pseudocode.length)
          }
          expect(f.state.comparisons).toBeGreaterThanOrEqual(prevC)
          expect(f.state.writes).toBeGreaterThanOrEqual(prevW)
          prevC = f.state.comparisons
          prevW = f.state.writes
          expect(typeof f.note).toBe("string")
        }
        const last = frames[frames.length - 1].state
        expect(last.sorted).toHaveLength(25)
      })

      it("has metadata and a positive growth function", () => {
        expect(algo.name.length).toBeGreaterThan(0)
        expect(algo.growth(64)).toBeGreaterThan(0)
      })
    })
  }

  it("bubble and insertion are linear on sorted input", () => {
    const sorted = Array.from({ length: 50 }, (_, i) => i + 1)
    expect(measureSort("bubble", sorted).comparisons).toBe(49)
    expect(measureSort("insertion", sorted).comparisons).toBe(49)
  })

  it("comparison-free algorithms report zero comparisons", () => {
    const arr = generateArray(30, 5)
    expect(measureSort("counting", arr).comparisons).toBe(0)
    expect(measureSort("radix", arr).comparisons).toBe(0)
  })

  it("exposes lookups", () => {
    expect(SORT_ALGORITHM_BY_ID.quick.name).toBe("Quick Sort")
    expect(isSortAlgorithmId("heap")).toBe(true)
    expect(isSortAlgorithmId("bogo")).toBe(false)
    expect(measureSort("merge", [2, 1]).result).toEqual([1, 2])
  })
})
