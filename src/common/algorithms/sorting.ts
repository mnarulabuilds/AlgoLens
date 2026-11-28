import type { Frame, FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

/** Snapshot of a sorting run at one step. */
export type SortState = {
  array: number[]
  /** Indices currently being compared. */
  compare: number[]
  /** Indices just written / swapped. */
  write: number[]
  /** Indices known to be in their final position. */
  sorted: number[]
  pivot?: number
  /** Active sub-range [lo, hi] (inclusive). */
  range?: [number, number]
  /** Auxiliary buffer (merge sort, counting/radix buckets). */
  aux?: number[]
  comparisons: number
  writes: number
}

export type SortAlgorithmId =
  | "bubble"
  | "selection"
  | "insertion"
  | "shell"
  | "merge"
  | "quick"
  | "heap"
  | "counting"
  | "radix"

export type SortAlgorithmInfo = {
  id: SortAlgorithmId
  name: string
  best: string
  average: string
  worst: string
  space: string
  stable: boolean
  summary: string
  /** Theoretical growth used for the complexity chart. */
  growth: (n: number) => number
  pseudocode: PseudocodeLine[]
  run: (input: number[]) => FrameGenerator<SortState>
}

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })
const nlogn = (n: number) => (n <= 1 ? n : n * Math.log2(n))

/** Mutable recorder shared by all algorithms. */
class Tracer {
  arr: number[]
  comparisons = 0
  writes = 0
  sorted = new Set<number>()
  range?: [number, number]
  pivot?: number
  aux?: number[]

  constructor(input: number[]) {
    this.arr = [...input]
  }

  frame(
    line: number,
    note: string,
    compare: number[] = [],
    write: number[] = []
  ): Frame<SortState> {
    return {
      line,
      note,
      state: {
        array: [...this.arr],
        compare,
        write,
        sorted: [...this.sorted],
        pivot: this.pivot,
        range: this.range,
        aux: this.aux ? [...this.aux] : undefined,
        comparisons: this.comparisons,
        writes: this.writes,
      },
    }
  }

  /** Records a comparison; returns arr[i] > arr[j]. */
  gt(i: number, j: number): boolean {
    this.comparisons++
    return this.arr[i] > this.arr[j]
  }

  swap(i: number, j: number) {
    ;[this.arr[i], this.arr[j]] = [this.arr[j], this.arr[i]]
    this.writes += 2
  }

  set(i: number, v: number) {
    this.arr[i] = v
    this.writes++
  }

  markAllSorted() {
    this.arr.forEach((_, i) => this.sorted.add(i))
    this.range = undefined
    this.pivot = undefined
    this.aux = undefined
  }
}

function* bubble(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start bubble sort on ${n} elements`)
  for (let i = 0; i < n - 1; i++) {
    let swapped = false
    for (let j = 0; j < n - i - 1; j++) {
      const bigger = t.gt(j, j + 1)
      yield t.frame(3, `Compare ${t.arr[j]} and ${t.arr[j + 1]}`, [j, j + 1])
      if (bigger) {
        t.swap(j, j + 1)
        swapped = true
        yield t.frame(
          4,
          `Swap → ${t.arr[j]} before ${t.arr[j + 1]}`,
          [],
          [j, j + 1]
        )
      }
    }
    t.sorted.add(n - i - 1)
    if (!swapped) {
      yield t.frame(5, "No swaps in this pass — array is sorted")
      break
    }
  }
  t.markAllSorted()
  yield t.frame(6, `Done: ${t.comparisons} comparisons, ${t.writes} writes`)
}

function* selection(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start selection sort on ${n} elements`)
  for (let i = 0; i < n - 1; i++) {
    let min = i
    t.pivot = min
    for (let j = i + 1; j < n; j++) {
      const smaller = t.gt(min, j)
      yield t.frame(
        3,
        `Is ${t.arr[j]} smaller than current min ${t.arr[min]}?`,
        [min, j]
      )
      if (smaller) {
        min = j
        t.pivot = min
        yield t.frame(4, `New minimum: ${t.arr[min]}`, [min])
      }
    }
    if (min !== i) {
      t.swap(i, min)
      yield t.frame(5, `Move ${t.arr[i]} into position ${i}`, [], [i, min])
    }
    t.sorted.add(i)
  }
  t.markAllSorted()
  yield t.frame(6, `Done: ${t.comparisons} comparisons, ${t.writes} writes`)
}

function* insertion(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start insertion sort on ${n} elements`)
  for (let i = 1; i < n; i++) {
    let j = i
    yield t.frame(1, `Insert ${t.arr[i]} into the sorted prefix`, [i])
    while (j > 0) {
      const bigger = t.gt(j - 1, j)
      yield t.frame(3, `Compare ${t.arr[j - 1]} and ${t.arr[j]}`, [j - 1, j])
      if (!bigger) break
      t.swap(j - 1, j)
      yield t.frame(4, `Shift ${t.arr[j]} right`, [], [j - 1, j])
      j--
    }
  }
  t.markAllSorted()
  yield t.frame(5, `Done: ${t.comparisons} comparisons, ${t.writes} writes`)
}

function* shell(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start shell sort on ${n} elements`)
  // Ciura-like gap sequence, trimmed to n.
  const gaps = [701, 301, 132, 57, 23, 10, 4, 1].filter((g) => g < n)
  if (gaps.length === 0) gaps.push(1)
  for (const gap of gaps) {
    yield t.frame(1, `Gap = ${gap}: insertion sort on every ${gap}th element`)
    for (let i = gap; i < n; i++) {
      let j = i
      while (j >= gap) {
        const bigger = t.gt(j - gap, j)
        yield t.frame(
          3,
          `Compare ${t.arr[j - gap]} and ${t.arr[j]} (gap ${gap})`,
          [j - gap, j]
        )
        if (!bigger) break
        t.swap(j - gap, j)
        yield t.frame(4, `Swap across gap ${gap}`, [], [j - gap, j])
        j -= gap
      }
    }
  }
  t.markAllSorted()
  yield t.frame(5, `Done: ${t.comparisons} comparisons, ${t.writes} writes`)
}

function* merge(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start merge sort on ${n} elements`)

  function* sort(lo: number, hi: number): FrameGenerator<SortState> {
    if (hi - lo < 1) return
    const mid = Math.floor((lo + hi) / 2)
    t.range = [lo, hi]
    yield t.frame(2, `Split [${lo}..${hi}] at ${mid}`)
    yield* sort(lo, mid)
    yield* sort(mid + 1, hi)
    t.range = [lo, hi]
    const left = t.arr.slice(lo, mid + 1)
    const right = t.arr.slice(mid + 1, hi + 1)
    t.aux = [...left, ...right]
    let i = 0
    let j = 0
    let k = lo
    while (i < left.length && j < right.length) {
      t.comparisons++
      yield t.frame(5, `Compare ${left[i]} and ${right[j]}`, [
        lo + i,
        mid + 1 + j,
      ])
      if (left[i] <= right[j]) t.set(k, left[i++])
      else t.set(k, right[j++])
      yield t.frame(5, `Write ${t.arr[k]} to position ${k}`, [], [k])
      k++
    }
    while (i < left.length) {
      t.set(k, left[i++])
      yield t.frame(5, `Copy remaining ${t.arr[k]}`, [], [k])
      k++
    }
    while (j < right.length) {
      t.set(k, right[j++])
      yield t.frame(5, `Copy remaining ${t.arr[k]}`, [], [k])
      k++
    }
    t.aux = undefined
  }

  yield* sort(0, n - 1)
  t.markAllSorted()
  yield t.frame(6, `Done: ${t.comparisons} comparisons, ${t.writes} writes`)
}

function* quick(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start quick sort on ${n} elements`)

  function* sort(lo: number, hi: number): FrameGenerator<SortState> {
    if (lo > hi) return
    if (lo === hi) {
      t.sorted.add(lo)
      return
    }
    t.range = [lo, hi]
    t.pivot = hi
    yield t.frame(2, `Partition [${lo}..${hi}] around pivot ${t.arr[hi]}`, [hi])
    let i = lo - 1
    for (let j = lo; j < hi; j++) {
      const less = t.gt(hi, j)
      yield t.frame(4, `Is ${t.arr[j]} < pivot ${t.arr[hi]}?`, [j, hi])
      if (less) {
        i++
        if (i !== j) {
          t.swap(i, j)
          yield t.frame(5, `Move ${t.arr[i]} to the left side`, [], [i, j])
        }
      }
    }
    t.swap(i + 1, hi)
    const p = i + 1
    t.sorted.add(p)
    t.pivot = undefined
    yield t.frame(6, `Pivot ${t.arr[p]} lands at index ${p}`, [], [p, hi])
    yield* sort(lo, p - 1)
    yield* sort(p + 1, hi)
  }

  yield* sort(0, n - 1)
  t.markAllSorted()
  yield t.frame(7, `Done: ${t.comparisons} comparisons, ${t.writes} writes`)
}

function* heap(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start heap sort on ${n} elements`)

  function* siftDown(start: number, end: number): FrameGenerator<SortState> {
    let root = start
    while (2 * root + 1 <= end) {
      const child = 2 * root + 1
      let target = root
      const c1 = t.gt(child, target)
      yield t.frame(5, `Compare ${t.arr[child]} with ${t.arr[target]}`, [
        child,
        target,
      ])
      if (c1) target = child
      if (child + 1 <= end) {
        const c2 = t.gt(child + 1, target)
        yield t.frame(5, `Compare ${t.arr[child + 1]} with ${t.arr[target]}`, [
          child + 1,
          target,
        ])
        if (c2) target = child + 1
      }
      if (target === root) return
      t.swap(root, target)
      yield t.frame(6, `Sift ${t.arr[target]} down`, [], [root, target])
      root = target
    }
  }

  t.range = [0, n - 1]
  yield t.frame(1, "Build a max-heap")
  for (let start = Math.floor((n - 2) / 2); start >= 0; start--) {
    yield* siftDown(start, n - 1)
  }
  for (let end = n - 1; end > 0; end--) {
    t.swap(0, end)
    t.sorted.add(end)
    t.range = [0, end - 1]
    yield t.frame(3, `Move max ${t.arr[end]} to index ${end}`, [], [0, end])
    yield* siftDown(0, end - 1)
  }
  t.markAllSorted()
  yield t.frame(7, `Done: ${t.comparisons} comparisons, ${t.writes} writes`)
}

function* counting(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start counting sort on ${n} elements`)
  if (n === 0) return
  const max = Math.max(...t.arr)
  const min = Math.min(...t.arr)
  const counts = new Array(max - min + 1).fill(0)
  t.aux = counts
  for (let i = 0; i < n; i++) {
    counts[t.arr[i] - min]++
    t.aux = counts
    yield t.frame(2, `Count ${t.arr[i]}`, [i])
  }
  let k = 0
  for (let v = 0; v < counts.length; v++) {
    while (counts[v] > 0) {
      t.set(k, v + min)
      counts[v]--
      t.aux = counts
      t.sorted.add(k)
      yield t.frame(4, `Write ${v + min} to position ${k}`, [], [k])
      k++
    }
  }
  t.markAllSorted()
  yield t.frame(
    5,
    `Done: 0 comparisons, ${t.writes} writes (not comparison-based)`
  )
}

function* radix(input: number[]): FrameGenerator<SortState> {
  const t = new Tracer(input)
  const n = t.arr.length
  yield t.frame(0, `Start LSD radix sort on ${n} elements`)
  if (n === 0) return
  const max = Math.max(...t.arr)
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const place = exp === 1 ? "ones" : exp === 10 ? "tens" : `${exp}s`
    yield t.frame(1, `Bucket by the ${place} digit`)
    const buckets: number[][] = Array.from({ length: 10 }, () => [])
    for (let i = 0; i < n; i++) {
      const d = Math.floor(t.arr[i] / exp) % 10
      buckets[d].push(t.arr[i])
      t.aux = buckets.map((b) => b.length)
      yield t.frame(2, `${t.arr[i]} → bucket ${d}`, [i])
    }
    let k = 0
    for (const bucket of buckets) {
      for (const v of bucket) {
        t.set(k, v)
        yield t.frame(3, `Collect ${v} into position ${k}`, [], [k])
        k++
      }
    }
  }
  t.markAllSorted()
  yield t.frame(
    4,
    `Done: 0 comparisons, ${t.writes} writes (not comparison-based)`
  )
}

export const SORT_ALGORITHMS: SortAlgorithmInfo[] = [
  {
    id: "bubble",
    name: "Bubble Sort",
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: true,
    summary:
      "Repeatedly swaps adjacent out-of-order pairs; the largest value bubbles to the end each pass.",
    growth: (n) => n * n,
    pseudocode: [
      L("bubbleSort(A):"),
      L("for i in 0 .. n-2:", 1),
      L("for j in 0 .. n-i-2:", 2),
      L("if A[j] > A[j+1]:", 3),
      L("swap(A[j], A[j+1])", 4),
      L("if no swaps this pass: stop", 2),
      L("return A", 1),
    ],
    run: bubble,
  },
  {
    id: "selection",
    name: "Selection Sort",
    best: "O(n²)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: false,
    summary:
      "Finds the minimum of the unsorted part and moves it to the front. Few writes, many comparisons.",
    growth: (n) => n * n,
    pseudocode: [
      L("selectionSort(A):"),
      L("for i in 0 .. n-2:", 1),
      L("min = i", 2),
      L("for j in i+1 .. n-1: if A[j] < A[min]:", 2),
      L("min = j", 3),
      L("swap(A[i], A[min])", 2),
      L("return A", 1),
    ],
    run: selection,
  },
  {
    id: "insertion",
    name: "Insertion Sort",
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    stable: true,
    summary:
      "Grows a sorted prefix by inserting each new element into place. Excellent on nearly-sorted data.",
    growth: (n) => n * n,
    pseudocode: [
      L("insertionSort(A):"),
      L("for i in 1 .. n-1:", 1),
      L("j = i", 2),
      L("while j > 0 and A[j-1] > A[j]:", 2),
      L("swap(A[j-1], A[j]); j = j - 1", 3),
      L("return A", 1),
    ],
    run: insertion,
  },
  {
    id: "shell",
    name: "Shell Sort",
    best: "O(n log n)",
    average: "≈ O(n^1.3)",
    worst: "O(n²)",
    space: "O(1)",
    stable: false,
    summary:
      "Insertion sort over shrinking gaps, so elements move long distances early.",
    growth: (n) => Math.pow(n, 1.3),
    pseudocode: [
      L("shellSort(A):"),
      L("for gap in [701, 301, 132, 57, 23, 10, 4, 1]:", 1),
      L("for i in gap .. n-1:", 2),
      L("while j >= gap and A[j-gap] > A[j]:", 3),
      L("swap(A[j-gap], A[j]); j = j - gap", 4),
      L("return A", 1),
    ],
    run: shell,
  },
  {
    id: "merge",
    name: "Merge Sort",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(n)",
    stable: true,
    summary:
      "Divide and conquer: split in half, sort each half, then merge the two sorted halves.",
    growth: nlogn,
    pseudocode: [
      L("mergeSort(A, lo, hi):"),
      L("if hi - lo < 1: return", 1),
      L("mid = (lo + hi) / 2", 1),
      L("mergeSort(A, lo, mid)", 1),
      L("mergeSort(A, mid+1, hi)", 1),
      L("merge(A[lo..mid], A[mid+1..hi])", 1),
      L("return A", 1),
    ],
    run: merge,
  },
  {
    id: "quick",
    name: "Quick Sort",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n²)",
    space: "O(log n)",
    stable: false,
    summary:
      "Partitions around a pivot so smaller values go left, larger right, then recurses on each side.",
    growth: nlogn,
    pseudocode: [
      L("quickSort(A, lo, hi):"),
      L("if lo >= hi: return", 1),
      L("pivot = A[hi]; i = lo - 1", 1),
      L("for j in lo .. hi-1:", 1),
      L("if A[j] < pivot:", 2),
      L("i = i + 1; swap(A[i], A[j])", 3),
      L("swap(A[i+1], A[hi]); recurse left & right", 1),
      L("return A", 1),
    ],
    run: quick,
  },
  {
    id: "heap",
    name: "Heap Sort",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(1)",
    stable: false,
    summary:
      "Builds a max-heap, then repeatedly moves the root (maximum) to the end and restores the heap.",
    growth: nlogn,
    pseudocode: [
      L("heapSort(A):"),
      L("buildMaxHeap(A)", 1),
      L("for end in n-1 .. 1:", 1),
      L("swap(A[0], A[end])", 2),
      L("siftDown(A, 0, end-1):", 2),
      L("pick the larger child", 3),
      L("swap with root if child is larger", 3),
      L("return A", 1),
    ],
    run: heap,
  },
  {
    id: "counting",
    name: "Counting Sort",
    best: "O(n + k)",
    average: "O(n + k)",
    worst: "O(n + k)",
    space: "O(k)",
    stable: true,
    summary:
      "Counts occurrences of each value, then writes them back in order. No comparisons; needs a small value range k.",
    growth: (n) => n + 90,
    pseudocode: [
      L("countingSort(A):"),
      L("count = array of zeros for each value", 1),
      L("for x in A: count[x] += 1", 1),
      L("for v in min .. max:", 1),
      L("write v count[v] times", 2),
      L("return A", 1),
    ],
    run: counting,
  },
  {
    id: "radix",
    name: "Radix Sort (LSD)",
    best: "O(d·n)",
    average: "O(d·n)",
    worst: "O(d·n)",
    space: "O(n)",
    stable: true,
    summary:
      "Stable bucket passes on each digit from least to most significant. No comparisons.",
    growth: (n) => 2 * n,
    pseudocode: [
      L("radixSort(A):"),
      L("for each digit place (1, 10, 100, ...):", 1),
      L("distribute A into buckets 0-9 by digit", 2),
      L("collect buckets back into A in order", 2),
      L("return A", 1),
    ],
    run: radix,
  },
]

export const SORT_ALGORITHM_BY_ID: Record<
  SortAlgorithmId,
  SortAlgorithmInfo
> = Object.fromEntries(SORT_ALGORITHMS.map((a) => [a.id, a])) as Record<
  SortAlgorithmId,
  SortAlgorithmInfo
>

export function isSortAlgorithmId(id: string): id is SortAlgorithmId {
  return id in SORT_ALGORITHM_BY_ID
}

/** Runs an algorithm without recording frames; returns final counters. */
export function measureSort(
  id: SortAlgorithmId,
  input: number[]
): { comparisons: number; writes: number; steps: number; result: number[] } {
  let last: SortState | undefined
  let steps = 0
  for (const f of SORT_ALGORITHM_BY_ID[id].run(input)) {
    last = f.state
    steps++
  }
  return {
    comparisons: last?.comparisons ?? 0,
    writes: last?.writes ?? 0,
    steps,
    result: last?.array ?? [...input],
  }
}
