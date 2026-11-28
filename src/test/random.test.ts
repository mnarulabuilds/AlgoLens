import { describe, it, expect } from "vitest"
import {
  createRng,
  generateArray,
  parseNumberList,
  randomSeed,
} from "common/helpers/random"

describe("random helpers", () => {
  it("is deterministic for a seed", () => {
    const a = createRng(42)
    const b = createRng(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
    expect(createRng(1)()).not.toBe(createRng(2)())
  })

  it("generates arrays for each preset within bounds", () => {
    for (const preset of [
      "random",
      "nearly-sorted",
      "reversed",
      "few-unique",
    ] as const) {
      const arr = generateArray(30, 7, preset)
      expect(arr).toHaveLength(30)
      arr.forEach((v) => {
        expect(v).toBeGreaterThanOrEqual(5)
        expect(v).toBeLessThanOrEqual(95)
      })
    }
    const rev = generateArray(20, 3, "reversed")
    expect(rev).toEqual([...rev].sort((x, y) => y - x))
    expect(
      new Set(generateArray(50, 3, "few-unique")).size
    ).toBeLessThanOrEqual(4)
    expect(generateArray(10, 9)).toEqual(generateArray(10, 9))
  })

  it("produces non-negative integer seeds", () => {
    const s = randomSeed()
    expect(Number.isInteger(s)).toBe(true)
    expect(s).toBeGreaterThanOrEqual(0)
  })

  it("parses number lists", () => {
    expect(parseNumberList("5, 3 8;1")).toEqual([5, 3, 8, 1])
    expect(parseNumberList("")).toBeNull()
    expect(parseNumberList("1, x")).toBeNull()
    expect(parseNumberList("1, 2000")).toBeNull()
    expect(parseNumberList("1 2 3", { maxLength: 2 })).toBeNull()
  })
})
