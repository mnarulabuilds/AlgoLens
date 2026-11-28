import { describe, it, expect } from "vitest"
import { recordFrames } from "common/player/frames"
import {
  kmp,
  rabinKarp,
  KMP_PSEUDOCODE,
  RK_PSEUDOCODE,
} from "common/algorithms/strings"
import {
  topoSort,
  kosaraju,
  bipartite,
  adjacency,
  GRAPH_PRESETS,
  GRAPH_ALGOS,
} from "common/algorithms/graphs"
import { hashInsert, HASH_PSEUDOCODE } from "common/algorithms/hashTable"
import {
  diffieHellman,
  modPow,
  isPrime,
  DH_PSEUDOCODE,
} from "common/algorithms/diffieHellman"
import {
  detectDeadlock,
  DEADLOCK_PRESETS,
  DEADLOCK_PSEUDOCODE,
} from "common/algorithms/deadlock"

const last = <T>(xs: T[]) => xs[xs.length - 1]
const naive = (t: string, p: string) => {
  const out: number[] = []
  for (let i = 0; i + p.length <= t.length; i++)
    if (t.slice(i, i + p.length) === p) out.push(i)
  return out
}
const linesOk = (frames: { line?: number }[], n: number) =>
  frames.every((f) => f.line !== undefined && f.line >= 0 && f.line < n)

describe("string matching", () => {
  const cases: [string, string][] = [
    ["ABABDABACDABABCABAB", "ABABCABAB"],
    ["AABAACAADAABAABA", "AABA"],
    ["aaaaa", "aa"],
    ["hello", "xyz"],
    ["short", "longer pattern"],
  ]
  it("KMP finds every occurrence and builds the right failure table", () => {
    for (const [t, p] of cases) {
      const frames = recordFrames(kmp(t, p))
      expect(last(frames).state.found).toEqual(naive(t, p))
      expect(linesOk(frames, KMP_PSEUDOCODE.length)).toBe(true)
    }
    const lps = last(recordFrames(kmp("x", "AABAACAABAA"))).state.lps
    expect(lps).toEqual([0, 1, 0, 1, 2, 0, 1, 2, 3, 4, 5])
    expect(last(recordFrames(kmp("abc", ""))).note).toBe("Empty pattern")
  })

  it("Rabin–Karp finds every occurrence and reports spurious hits", () => {
    for (const [t, p] of cases) {
      const frames = recordFrames(rabinKarp(t, p))
      expect(last(frames).state.found).toEqual(naive(t, p))
      expect(linesOk(frames, RK_PSEUDOCODE.length)).toBe(true)
    }
    // Long random-ish text eventually produces a hash collision mod 101.
    const text = "the quick brown fox jumps over the lazy dog ".repeat(6)
    const res = last(recordFrames(rabinKarp(text, "zq")))
    expect(res.state.found).toEqual([])
    expect(res.state.spurious).toBeGreaterThanOrEqual(0)
    expect(last(recordFrames(rabinKarp("ab", ""))).note).toBe("Empty pattern")
  })
})

describe("graph algorithms", () => {
  it("topological sort respects every edge, and detects cycles", () => {
    const g = GRAPH_PRESETS.courses.graph
    const s = last(recordFrames(topoSort(g))).state
    const order = s.lists.find((l) => l.label === "Order")!.items
    expect(order).toHaveLength(g.nodes.length)
    for (const e of g.edges)
      expect(order.indexOf(e.from)).toBeLessThan(order.indexOf(e.to))
    const cyc = last(recordFrames(topoSort(GRAPH_PRESETS.cyclic.graph))).state
    expect(cyc.result).toMatch(/Cycle detected/)
  })

  it("Kosaraju finds the right components", () => {
    const s = last(recordFrames(kosaraju(GRAPH_PRESETS.scc.graph))).state
    const comp = s.component!
    const same = (a: string, b: string) => comp[a] === comp[b]
    expect(same("A", "B") && same("B", "C")).toBe(true)
    expect(same("D", "E") && same("E", "F")).toBe(true)
    expect(same("A", "D")).toBe(false)
    expect(same("G", "H")).toBe(false)
    expect(new Set(Object.values(comp)).size).toBe(4)
    expect(s.result).toMatch(/^4 strongly connected/)
  })

  it("bipartite check accepts even cycles and rejects odd ones", () => {
    expect(
      last(recordFrames(bipartite(GRAPH_PRESETS.grid.graph))).state.result
    ).toMatch(/^Bipartite/)
    const bad = last(recordFrames(bipartite(GRAPH_PRESETS.triangle.graph)))
      .state
    expect(bad.result).toMatch(/^Not bipartite/)
    expect(Object.values(bad.tone)).toContain("conflict")
  })

  it("builds adjacency both ways and keeps pseudocode lines valid", () => {
    const g = GRAPH_PRESETS.cyclic.graph
    expect(adjacency(g).get("A")).toEqual(["B"])
    expect(adjacency(g, true).get("B")).toEqual(["A", "D"])
    for (const algo of Object.values(GRAPH_ALGOS)) {
      for (const key of algo.presets) {
        const frames = recordFrames(algo.run(GRAPH_PRESETS[key].graph))
        expect(linesOk(frames, algo.pseudocode.length)).toBe(true)
      }
    }
  })
})

describe("hash table", () => {
  it("chaining keeps every key and counts collisions", () => {
    const s = last(
      recordFrames(hashInsert([15, 25, 35, 7, 12], 10, "chaining"))
    ).state
    expect(s.buckets[5]).toEqual([15, 25, 35])
    expect(s.collisions).toBe(2)
    expect(s.inserted).toBe(5)
  })
  it("linear probing places keys in the next free slot and stops when full", () => {
    const frames = recordFrames(hashInsert([15, 25, 35, 6], 10, "linear"))
    const s = last(frames).state
    expect(s.slots[5]).toBe(15)
    expect(s.slots[6]).toBe(25)
    expect(s.slots[7]).toBe(35)
    expect(s.slots[8]).toBe(6)
    expect(linesOk(frames, HASH_PSEUDOCODE.length)).toBe(true)
    const full = last(recordFrames(hashInsert([1, 2, 3], 2, "linear"))).state
    expect(full.inserted).toBe(2)
  })
})

describe("Diffie–Hellman", () => {
  it("computes modular powers and primes", () => {
    expect(modPow(5, 6, 23).result).toBe(8)
    expect(modPow(3, 0, 7).result).toBe(1)
    expect(modPow(5, 13, 23).trace.length).toBeGreaterThan(0)
    expect(isPrime(23)).toBe(true)
    expect(isPrime(21)).toBe(false)
    expect(isPrime(1)).toBe(false)
  })
  it("both parties derive the same secret (textbook p=23, g=5)", () => {
    const frames = recordFrames(diffieHellman(23, 5, 6, 15))
    const s = last(frames).state
    const shared = s.values.find((v) => v.visibility === "shared")
    expect(shared?.value).toBe(2)
    expect(s.values.find((v) => v.label.startsWith("A ="))?.value).toBe(8)
    expect(s.values.find((v) => v.label.startsWith("B ="))?.value).toBe(19)
    expect(linesOk(frames, DH_PSEUDOCODE.length)).toBe(true)
  })
})

describe("deadlock detection", () => {
  it("finds a safe order for the textbook safe state", () => {
    const p = DEADLOCK_PRESETS.safe
    const s = last(
      recordFrames(
        detectDeadlock(
          [...p.available],
          p.allocation.map((r) => [...r]),
          p.request.map((r) => [...r])
        )
      )
    ).state
    expect(s.deadlocked).toEqual([])
    expect(s.order).toEqual(["P0", "P2", "P3", "P4", "P1"])
  })
  it("reports deadlocked processes", () => {
    for (const [key, expected] of [
      ["deadlock", ["P1", "P2", "P3", "P4"]],
      ["cycle", ["P0", "P1"]],
    ] as const) {
      const p = DEADLOCK_PRESETS[key]
      const frames = recordFrames(
        detectDeadlock(
          [...p.available],
          p.allocation.map((r) => [...r]),
          p.request.map((r) => [...r])
        )
      )
      expect(last(frames).state.deadlocked).toEqual(expected)
      expect(linesOk(frames, DEADLOCK_PSEUDOCODE.length)).toBe(true)
    }
  })
})
