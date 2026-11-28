import type { Frame, FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

export type Cell = [number, number]

export type DPState = {
  /** Table values; null = not yet computed. */
  table: (number | null)[][]
  rowLabels: string[]
  colLabels: string[]
  current?: Cell
  /** Cells the current value was derived from. */
  deps: Cell[]
  /** Traceback / reconstruction path. */
  path: Cell[]
  /** Final answer once known. */
  answer?: string
}

export type DPAlgorithmId =
  | "lcs"
  | "editDistance"
  | "knapsack"
  | "coinChange"
  | "lis"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

class DPTracer {
  table: (number | null)[][]
  path: Cell[] = []
  answer?: string

  constructor(
    rows: number,
    cols: number,
    public rowLabels: string[],
    public colLabels: string[]
  ) {
    this.table = Array.from({ length: rows }, () =>
      new Array<number | null>(cols).fill(null)
    )
  }

  frame(
    line: number,
    note: string,
    current?: Cell,
    deps: Cell[] = []
  ): Frame<DPState> {
    return {
      line,
      note,
      state: {
        table: this.table.map((r) => [...r]),
        rowLabels: this.rowLabels,
        colLabels: this.colLabels,
        current,
        deps,
        path: [...this.path],
        answer: this.answer,
      },
    }
  }

  get(r: number, c: number): number {
    return this.table[r][c] ?? 0
  }
}

// ---------------------------------------------------------------- LCS
export function* lcs(a: string, b: string): FrameGenerator<DPState> {
  const n = a.length
  const m = b.length
  const t = new DPTracer(n + 1, m + 1, ["∅", ...a], ["∅", ...b])
  yield t.frame(0, `Longest common subsequence of "${a}" and "${b}"`)
  for (let i = 0; i <= n; i++) t.table[i][0] = 0
  for (let j = 0; j <= m; j++) t.table[0][j] = 0
  yield t.frame(1, "Empty prefixes have LCS length 0")
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        t.table[i][j] = t.get(i - 1, j - 1) + 1
        yield t.frame(
          3,
          `'${a[i - 1]}' matches → 1 + diagonal = ${t.table[i][j]}`,
          [i, j],
          [[i - 1, j - 1]]
        )
      } else {
        t.table[i][j] = Math.max(t.get(i - 1, j), t.get(i, j - 1))
        yield t.frame(
          5,
          `'${a[i - 1]}' ≠ '${b[j - 1]}' → max(up ${t.get(
            i - 1,
            j
          )}, left ${t.get(i, j - 1)}) = ${t.table[i][j]}`,
          [i, j],
          [
            [i - 1, j],
            [i, j - 1],
          ]
        )
      }
    }
  }
  // Traceback
  let i = n
  let j = m
  let seq = ""
  while (i > 0 && j > 0) {
    t.path.push([i, j])
    if (a[i - 1] === b[j - 1]) {
      seq = a[i - 1] + seq
      i--
      j--
    } else if (t.get(i - 1, j) >= t.get(i, j - 1)) i--
    else j--
    yield t.frame(6, `Trace back… "${seq}"`, [i, j])
  }
  t.answer = `LCS length ${t.get(n, m)}: "${seq}"`
  yield t.frame(7, t.answer)
}

// ------------------------------------------------------- Edit distance
export function* editDistance(a: string, b: string): FrameGenerator<DPState> {
  const n = a.length
  const m = b.length
  const t = new DPTracer(n + 1, m + 1, ["∅", ...a], ["∅", ...b])
  yield t.frame(0, `Edit distance from "${a}" to "${b}"`)
  for (let i = 0; i <= n; i++) t.table[i][0] = i
  for (let j = 0; j <= m; j++) t.table[0][j] = j
  yield t.frame(1, "Converting to/from an empty string costs its length")
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        t.table[i][j] = t.get(i - 1, j - 1)
        yield t.frame(
          3,
          `'${a[i - 1]}' = '${b[j - 1]}' → copy diagonal (${t.table[i][j]})`,
          [i, j],
          [[i - 1, j - 1]]
        )
      } else {
        const del = t.get(i - 1, j)
        const ins = t.get(i, j - 1)
        const sub = t.get(i - 1, j - 1)
        t.table[i][j] = 1 + Math.min(del, ins, sub)
        yield t.frame(
          5,
          `1 + min(delete ${del}, insert ${ins}, replace ${sub}) = ${t.table[i][j]}`,
          [i, j],
          [
            [i - 1, j],
            [i, j - 1],
            [i - 1, j - 1],
          ]
        )
      }
    }
  }
  const ops: string[] = []
  let i = n
  let j = m
  t.path.push([i, j])
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      i--
      j--
    } else if (i > 0 && j > 0 && t.get(i, j) === t.get(i - 1, j - 1) + 1) {
      ops.unshift(`replace '${a[i - 1]}'→'${b[j - 1]}'`)
      i--
      j--
    } else if (i > 0 && t.get(i, j) === t.get(i - 1, j) + 1) {
      ops.unshift(`delete '${a[i - 1]}'`)
      i--
    } else {
      ops.unshift(`insert '${b[j - 1]}'`)
      j--
    }
    t.path.push([i, j])
    yield t.frame(6, `Trace back: ${ops[0] ?? "match"}`, [i, j])
  }
  t.answer = `Distance ${t.get(n, m)}${ops.length ? `: ${ops.join(", ")}` : ""}`
  yield t.frame(7, t.answer)
}

// ------------------------------------------------------ 0/1 Knapsack
export function* knapsack(
  weights: number[],
  values: number[],
  capacity: number
): FrameGenerator<DPState> {
  const n = Math.min(weights.length, values.length)
  const rowLabels = [
    "∅",
    ...Array.from(
      { length: n },
      (_, k) => `#${k + 1} w${weights[k]} v${values[k]}`
    ),
  ]
  const colLabels = Array.from({ length: capacity + 1 }, (_, c) => String(c))
  const t = new DPTracer(n + 1, capacity + 1, rowLabels, colLabels)
  yield t.frame(0, `0/1 knapsack: ${n} items, capacity ${capacity}`)
  for (let c = 0; c <= capacity; c++) t.table[0][c] = 0
  yield t.frame(1, "With no items the best value is 0")
  for (let i = 1; i <= n; i++) {
    const w = weights[i - 1]
    const v = values[i - 1]
    for (let c = 0; c <= capacity; c++) {
      const skip = t.get(i - 1, c)
      if (w > c) {
        t.table[i][c] = skip
        yield t.frame(
          3,
          `Item ${i} (w${w}) doesn't fit in ${c} → skip = ${skip}`,
          [i, c],
          [[i - 1, c]]
        )
      } else {
        const take = t.get(i - 1, c - w) + v
        t.table[i][c] = Math.max(skip, take)
        yield t.frame(
          5,
          `max(skip ${skip}, take ${v} + ${t.get(i - 1, c - w)}) = ${
            t.table[i][c]
          }`,
          [i, c],
          [
            [i - 1, c],
            [i - 1, c - w],
          ]
        )
      }
    }
  }
  const chosen: number[] = []
  let c = capacity
  for (let i = n; i >= 1; i--) {
    t.path.push([i, c])
    if (t.get(i, c) !== t.get(i - 1, c)) {
      chosen.unshift(i)
      c -= weights[i - 1]
      yield t.frame(6, `Item ${i} was taken`, [i, c])
    } else {
      yield t.frame(6, `Item ${i} was skipped`, [i, c])
    }
  }
  t.path.push([0, c])
  t.answer = `Best value ${t.get(n, capacity)} using items ${
    chosen.length ? chosen.join(", ") : "none"
  }`
  yield t.frame(7, t.answer)
}

// -------------------------------------------------------- Coin change
export function* coinChange(
  coins: number[],
  amount: number
): FrameGenerator<DPState> {
  const INF = Number.POSITIVE_INFINITY
  const colLabels = Array.from({ length: amount + 1 }, (_, c) => String(c))
  const t = new DPTracer(1, amount + 1, ["min coins"], colLabels)
  const from: number[] = new Array(amount + 1).fill(-1)
  yield t.frame(0, `Fewest coins from [${coins.join(", ")}] to make ${amount}`)
  t.table[0][0] = 0
  yield t.frame(1, "0 coins make amount 0", [0, 0])
  for (let x = 1; x <= amount; x++) {
    let best = INF
    const deps: Cell[] = []
    for (const coin of coins) {
      if (
        coin <= x &&
        t.table[0][x - coin] !== null &&
        t.table[0][x - coin] !== -1
      ) {
        deps.push([0, x - coin])
        const cand = t.get(0, x - coin) + 1
        if (cand < best) {
          best = cand
          from[x] = coin
        }
      }
    }
    t.table[0][x] = best === INF ? -1 : best
    yield t.frame(
      4,
      best === INF
        ? `Amount ${x} cannot be made (−1)`
        : `Amount ${x}: best is ${best} coin${
            best === 1 ? "" : "s"
          } (last coin ${from[x]})`,
      [0, x],
      deps
    )
  }
  if (t.get(0, amount) === -1) {
    t.answer = `Amount ${amount} cannot be made`
  } else {
    const used: number[] = []
    let x = amount
    while (x > 0) {
      t.path.push([0, x])
      used.push(from[x])
      x -= from[x]
      yield t.frame(5, `Use coin ${used[used.length - 1]}`, [0, x])
    }
    t.path.push([0, 0])
    t.answer = `${used.length} coin${used.length === 1 ? "" : "s"}: ${used.join(
      " + "
    )} = ${amount}`
  }
  yield t.frame(6, t.answer)
}

// ------------------------------------------------ Longest increasing subsequence
export function* lis(arr: number[]): FrameGenerator<DPState> {
  const n = arr.length
  const t = new DPTracer(
    2,
    n,
    ["value", "LIS ending here"],
    arr.map((_, i) => String(i))
  )
  const prev = new Array(n).fill(-1)
  for (let i = 0; i < n; i++) t.table[0][i] = arr[i]
  yield t.frame(
    0,
    `Longest strictly increasing subsequence of [${arr.join(", ")}]`
  )
  for (let i = 0; i < n; i++) {
    t.table[1][i] = 1
    yield t.frame(2, `Every element alone is an LIS of length 1`, [1, i])
    for (let j = 0; j < i; j++) {
      if (arr[j] < arr[i] && t.get(1, j) + 1 > t.get(1, i)) {
        t.table[1][i] = t.get(1, j) + 1
        prev[i] = j
        yield t.frame(
          4,
          `${arr[j]} < ${arr[i]} → extend LIS ending at ${j}: length ${t.table[1][i]}`,
          [1, i],
          [
            [1, j],
            [0, j],
          ]
        )
      }
    }
  }
  if (n === 0) {
    t.answer = "Empty input"
    yield t.frame(5, t.answer)
    return
  }
  let best = 0
  for (let i = 1; i < n; i++) if (t.get(1, i) > t.get(1, best)) best = i
  const seq: number[] = []
  for (let k = best; k !== -1; k = prev[k]) {
    seq.unshift(arr[k])
    t.path.push([0, k], [1, k])
    yield t.frame(5, `Follow predecessor links: [${seq.join(", ")}]`, [1, k])
  }
  t.answer = `LIS length ${seq.length}: [${seq.join(", ")}]`
  yield t.frame(6, t.answer)
}

export type DPAlgorithmInfo = {
  id: DPAlgorithmId
  name: string
  complexity: string
  summary: string
  recurrence: string
  pseudocode: PseudocodeLine[]
}

export const DP_INFO: Record<DPAlgorithmId, DPAlgorithmInfo> = {
  lcs: {
    id: "lcs",
    name: "Longest Common Subsequence",
    complexity: "O(n·m) time, O(n·m) space",
    summary:
      "Longest sequence of characters appearing in both strings in the same order (not necessarily contiguous). Used in diff tools and DNA alignment.",
    recurrence:
      "dp[i][j] = a[i]==b[j] ? dp[i-1][j-1]+1 : max(dp[i-1][j], dp[i][j-1])",
    pseudocode: [
      L("lcs(a, b):"),
      L("dp[i][0] = dp[0][j] = 0", 1),
      L("for i in 1..n, j in 1..m:", 1),
      L("if a[i] == b[j]: dp[i][j] = dp[i-1][j-1] + 1", 2),
      L("else:", 2),
      L("dp[i][j] = max(dp[i-1][j], dp[i][j-1])", 3),
      L("trace back from dp[n][m]", 1),
      L("return dp[n][m]", 1),
    ],
  },
  editDistance: {
    id: "editDistance",
    name: "Edit Distance (Levenshtein)",
    complexity: "O(n·m) time, O(n·m) space",
    summary:
      "Minimum number of single-character inserts, deletes and replacements to turn one string into another. Powers spell-checkers and fuzzy search.",
    recurrence:
      "dp[i][j] = a[i]==b[j] ? dp[i-1][j-1] : 1 + min(del, ins, replace)",
    pseudocode: [
      L("editDistance(a, b):"),
      L("dp[i][0] = i; dp[0][j] = j", 1),
      L("for i in 1..n, j in 1..m:", 1),
      L("if a[i] == b[j]: dp[i][j] = dp[i-1][j-1]", 2),
      L("else:", 2),
      L("dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])", 3),
      L("trace back to list the edits", 1),
      L("return dp[n][m]", 1),
    ],
  },
  knapsack: {
    id: "knapsack",
    name: "0/1 Knapsack",
    complexity: "O(n·W) time, O(n·W) space",
    summary:
      "Choose items to maximise value without exceeding the capacity; each item is taken at most once.",
    recurrence: "dp[i][c] = max(dp[i-1][c], v[i] + dp[i-1][c-w[i]])",
    pseudocode: [
      L("knapsack(w, v, W):"),
      L("dp[0][c] = 0", 1),
      L("for i in 1..n, c in 0..W:", 1),
      L("if w[i] > c: dp[i][c] = dp[i-1][c]", 2),
      L("else:", 2),
      L("dp[i][c] = max(dp[i-1][c], v[i] + dp[i-1][c-w[i]])", 3),
      L("walk back: value changed ⇒ item taken", 1),
      L("return dp[n][W]", 1),
    ],
  },
  coinChange: {
    id: "coinChange",
    name: "Coin Change (fewest coins)",
    complexity: "O(amount · coins) time, O(amount) space",
    summary:
      "Fewest coins that add up to an amount, with unlimited coins of each denomination. Greedy fails for coins like [1, 3, 4]; DP doesn't.",
    recurrence: "dp[x] = 1 + min(dp[x - coin]) over coins ≤ x",
    pseudocode: [
      L("coinChange(coins, amount):"),
      L("dp[0] = 0", 1),
      L("for x in 1..amount:", 1),
      L("for coin in coins (coin ≤ x):", 2),
      L("dp[x] = min(dp[x], dp[x - coin] + 1)", 3),
      L("follow the last coin used back to 0", 1),
      L("return dp[amount]", 1),
    ],
  },
  lis: {
    id: "lis",
    name: "Longest Increasing Subsequence",
    complexity: "O(n²) time (O(n log n) with patience sorting)",
    summary:
      "Longest subsequence whose values strictly increase. Each cell stores the best length of an increasing run ending at that index.",
    recurrence: "dp[i] = 1 + max(dp[j]) over j < i with a[j] < a[i]",
    pseudocode: [
      L("lis(a):"),
      L("for i in 0..n-1:", 1),
      L("dp[i] = 1", 2),
      L("for j in 0..i-1:", 2),
      L("if a[j] < a[i]: dp[i] = max(dp[i], dp[j] + 1)", 3),
      L("follow predecessors from the max cell", 1),
      L("return max(dp)", 1),
    ],
  },
}
