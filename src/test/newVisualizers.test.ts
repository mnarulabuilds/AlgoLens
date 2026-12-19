import { describe, expect, it } from "vitest"
import { recordFrames } from "common/player/frames"
import {
  AVL_PRESETS,
  AVL_PSEUDOCODE,
  avlInorder,
  avlIsBalanced,
  avlInsert,
} from "common/algorithms/avl"
import {
  rangeSum,
  SEG_DEFAULT_ARRAY,
  SEG_PSEUDOCODE,
  segmentTreeDemo,
} from "common/algorithms/segmentTree"
import {
  MAXFLOW_PRESETS,
  MAXFLOW_PSEUDOCODE,
  maxFlowValue,
  edmondsKarp,
} from "common/algorithms/maxFlow"
import {
  fkPoint,
  inverseKinematics,
  IK_PSEUDOCODE,
  solveIk,
} from "common/algorithms/inverseKinematics"
import {
  AUTOMATA_PRESETS,
  automataAccepts,
  automataAlphabet,
  groupedAutomataTransitions,
  DFA_PSEUDOCODE,
  runAutomata,
} from "common/algorithms/automata"
import { CACHE_PSEUDOCODE, simulateCache } from "common/algorithms/cacheSim"
import {
  dft,
  fftValues,
  FFT_PRESETS,
  FFT_PSEUDOCODE,
  radix2Fft,
} from "common/algorithms/fft"
import {
  TCP_PRESETS,
  TCP_PSEUDOCODE,
  tcpCongestion,
} from "common/algorithms/tcpCongestion"
import {
  MINIMAX_PRESETS,
  MINIMAX_PSEUDOCODE,
  searchTicTacToe,
} from "common/algorithms/minimax"
import {
  andrewHull,
  HULL_PRESETS,
  HULL_PSEUDOCODE,
  hullIds,
} from "common/algorithms/convexHull"

const last = <T>(xs: T[]) => xs[xs.length - 1]
const linesOk = (frames: { line?: number }[], n: number) =>
  frames.every((f) => f.line !== undefined && f.line >= 0 && f.line < n)

describe("new AlgoLens topics", () => {
  it("AVL stays balanced and sorted for every preset", () => {
    for (const preset of Object.values(AVL_PRESETS)) {
      const frames = recordFrames(avlInsert(preset.keys))
      expect(avlIsBalanced(preset.keys)).toBe(true)
      expect(avlInorder(preset.keys)).toEqual(
        [...new Set(preset.keys)].sort((a, b) => a - b)
      )
      expect(linesOk(frames, AVL_PSEUDOCODE.length)).toBe(true)
    }
  })

  it("segment tree range sums match a linear scan", () => {
    const frames = recordFrames(segmentTreeDemo(SEG_DEFAULT_ARRAY, 1, 4))
    expect(last(frames).state.answer).toBe(rangeSum(SEG_DEFAULT_ARRAY, 1, 4))
    expect(linesOk(frames, SEG_PSEUDOCODE.length)).toBe(true)
  })

  it("Edmonds–Karp finds the textbook max flow of 23", () => {
    expect(maxFlowValue(MAXFLOW_PRESETS.textbook)).toBe(23)
    expect(maxFlowValue(MAXFLOW_PRESETS.simple)).toBe(5)
    const frames = recordFrames(edmondsKarp(MAXFLOW_PRESETS.textbook))
    expect(linesOk(frames, MAXFLOW_PSEUDOCODE.length)).toBe(true)
  })

  it("inverse kinematics recovers the target with forward kinematics", () => {
    const { reachable, solutions } = solveIk(90, 40)
    expect(reachable).toBe(true)
    for (const sol of solutions) {
      const end = fkPoint(sol).end
      expect(end.x).toBeCloseTo(90, 5)
      expect(end.y).toBeCloseTo(40, 5)
    }
    expect(solveIk(160, 20).reachable).toBe(false)
    const frames = recordFrames(inverseKinematics(90, 40))
    expect(linesOk(frames, IK_PSEUDOCODE.length)).toBe(true)
  })

  it("DFA and NFA presets accept and reject the expected strings", () => {
    expect(automataAccepts(AUTOMATA_PRESETS.ends01, "10101")).toBe(true)
    expect(automataAccepts(AUTOMATA_PRESETS.ends01, "1010")).toBe(false)
    expect(automataAccepts(AUTOMATA_PRESETS.contains01, "1101")).toBe(true)
    expect(automataAccepts(AUTOMATA_PRESETS.contains01, "111")).toBe(false)
    expect(automataAccepts(AUTOMATA_PRESETS.epsilon, "aaabb")).toBe(true)
    expect(automataAccepts(AUTOMATA_PRESETS.epsilon, "bba")).toBe(false)
    const frames = recordFrames(runAutomata(AUTOMATA_PRESETS.ends01))
    expect(linesOk(frames, DFA_PSEUDOCODE.length)).toBe(true)
    expect(automataAlphabet(AUTOMATA_PRESETS.ends01)).toEqual(["0", "1"])
    const grouped = groupedAutomataTransitions(
      AUTOMATA_PRESETS.contains01.transitions
    )
    expect(
      grouped.find((e) => e.from === "q0" && e.to === "q0")?.symbols
    ).toEqual(["0", "1"])
  })

  it("direct-mapped caches suffer conflict misses that associativity avoids", () => {
    const trace = [0, 8, 0, 8]
    const direct = last(recordFrames(simulateCache("direct", trace))).state
    const full = last(recordFrames(simulateCache("full", trace))).state
    expect(direct.misses).toBeGreaterThan(full.misses)
    expect(direct.hits + direct.misses).toBe(trace.length)
    const frames = recordFrames(simulateCache("direct", trace))
    expect(linesOk(frames, CACHE_PSEUDOCODE.length)).toBe(true)
  })

  it("radix-2 FFT matches a naive DFT", () => {
    for (const preset of Object.values(FFT_PRESETS)) {
      const got = fftValues(preset.samples)
      const expectDft = dft(preset.samples)
      got.forEach((z, i) => {
        expect(z.re).toBeCloseTo(expectDft[i].re, 6)
        expect(z.im).toBeCloseTo(expectDft[i].im, 6)
      })
    }
    const frames = recordFrames(radix2Fft(FFT_PRESETS.impulse.samples))
    expect(linesOk(frames, FFT_PSEUDOCODE.length)).toBe(true)
  })

  it("TCP Tahoe drops to cwnd 1 after loss; Reno keeps a larger window after triple dup ACKs", () => {
    const reno = recordFrames(
      tcpCongestion(
        TCP_PRESETS.renoTriple.flavor,
        TCP_PRESETS.renoTriple.events
      )
    )
    const triple = reno.find((f) => f.state.event === "triple")
    expect(triple?.state.cwnd).toBeGreaterThan(1)
    const tahoe = recordFrames(
      tcpCongestion(
        TCP_PRESETS.tahoeTriple.flavor,
        TCP_PRESETS.tahoeTriple.events
      )
    )
    const tahoeLoss = tahoe.find((f) => f.state.event === "triple")
    expect(tahoeLoss?.state.cwnd).toBe(1)
    expect(linesOk(reno, TCP_PSEUDOCODE.length)).toBe(true)
  })

  it("alpha-beta returns the same best move as minimax and visits fewer nodes", () => {
    const board = MINIMAX_PRESETS.mid.board
    const mm = last(recordFrames(searchTicTacToe(board, "minimax"))).state
    const ab = last(recordFrames(searchTicTacToe(board, "alphabeta"))).state
    expect(ab.bestMove).toBe(mm.bestMove)
    expect(ab.visited).toBeLessThanOrEqual(mm.visited)
    const frames = recordFrames(searchTicTacToe(board, "alphabeta"))
    expect(linesOk(frames, MINIMAX_PSEUDOCODE.length)).toBe(true)
    const win = last(
      recordFrames(searchTicTacToe(MINIMAX_PRESETS.win.board, "minimax"))
    ).state
    expect(win.bestMove).toBe(2)
  })

  it("Andrew’s hull keeps only extreme points", () => {
    const hull = hullIds(HULL_PRESETS.square.points)
    expect(hull).toEqual(expect.arrayContaining([0, 1, 2, 3]))
    expect(hull).not.toContain(4)
    expect(hull).not.toContain(5)
    const frames = recordFrames(andrewHull(HULL_PRESETS.scatter.points))
    expect(linesOk(frames, HULL_PSEUDOCODE.length)).toBe(true)
  })
})
