import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type SegNodeView = {
  id: number
  l: number
  r: number
  value: number | null
  x: number
  y: number
  left: number | null
  right: number | null
}

export type SegState = {
  array: number[]
  nodes: SegNodeView[]
  highlight: number[]
  query?: [number, number]
  partial?: number
  answer?: number
  phase: "build" | "query"
}

export const SEG_PSEUDOCODE: PseudocodeLine[] = [
  L("build(node, l, r):"),
  L("if l == r: tree[node] = a[l]; return", 1),
  L("build left and right halves, tree[node] = left + right", 1),
  L("query(node, l, r, ql, qr):"),
  L("if [l,r] outside [ql,qr]: return 0", 1),
  L("if [l,r] inside [ql,qr]: return tree[node]", 1),
  L("return query(left) + query(right)", 1),
]

export const SEG_DEFAULT_ARRAY = [1, 3, 5, 7, 9, 11]
export const SEG_DEFAULT_QUERY: [number, number] = [1, 4]

type Internal = {
  id: number
  l: number
  r: number
  value: number | null
  left: Internal | null
  right: Internal | null
}

function layout(root: Internal | null): SegNodeView[] {
  const nodes: SegNodeView[] = []
  const walk = (n: Internal | null, depth: number, x0: number, x1: number) => {
    if (!n) return
    const x = (x0 + x1) / 2
    nodes.push({
      id: n.id,
      l: n.l,
      r: n.r,
      value: n.value,
      x,
      y: 32 + depth * 70,
      left: n.left?.id ?? null,
      right: n.right?.id ?? null,
    })
    const mid = (x0 + x1) / 2
    walk(n.left, depth + 1, x0, mid)
    walk(n.right, depth + 1, mid, x1)
  }
  walk(root, 0, 20, 620)
  return nodes
}

export function* segmentTreeDemo(
  array: number[],
  ql: number,
  qr: number
): FrameGenerator<SegState> {
  let nextId = 1
  const make = (l: number, r: number): Internal => ({
    id: nextId++,
    l,
    r,
    value: null,
    left: null,
    right: null,
  })

  const root = make(0, array.length - 1)
  const snap = (extra: Partial<SegState> = {}): SegState => ({
    array: [...array],
    nodes: layout(root),
    highlight: extra.highlight ?? [],
    query: extra.query,
    partial: extra.partial,
    answer: extra.answer,
    phase: extra.phase ?? "build",
  })

  yield {
    line: 0,
    note: `Build a sum segment tree over [${array.join(", ")}]`,
    state: snap({ phase: "build" }),
  }

  function* build(node: Internal): FrameGenerator<SegState> {
    if (node.l === node.r) {
      node.value = array[node.l]
      yield {
        line: 1,
        note: `Leaf [${node.l},${node.r}] stores ${node.value}`,
        state: snap({ highlight: [node.id], phase: "build" }),
      }
      return
    }
    const mid = Math.floor((node.l + node.r) / 2)
    node.left = make(node.l, mid)
    node.right = make(mid + 1, node.r)
    yield* build(node.left)
    yield* build(node.right)
    node.value = (node.left.value ?? 0) + (node.right.value ?? 0)
    yield {
      line: 2,
      note: `Node [${node.l},${node.r}] = ${node.left.value} + ${node.right.value} = ${node.value}`,
      state: snap({ highlight: [node.id], phase: "build" }),
    }
  }

  yield* build(root)

  const lo = Math.max(0, Math.min(ql, qr))
  const hi = Math.min(array.length - 1, Math.max(ql, qr))
  let total = 0

  yield {
    line: 3,
    note: `Query sum on range [${lo}, ${hi}]`,
    state: snap({ phase: "query", query: [lo, hi], partial: 0 }),
  }

  function* query(node: Internal): FrameGenerator<SegState> {
    if (node.r < lo || node.l > hi) {
      yield {
        line: 4,
        note: `[${node.l},${node.r}] is outside [${lo},${hi}] — skip`,
        state: snap({
          highlight: [node.id],
          phase: "query",
          query: [lo, hi],
          partial: total,
        }),
      }
      return
    }
    if (lo <= node.l && node.r <= hi) {
      total += node.value ?? 0
      yield {
        line: 5,
        note: `[${node.l},${node.r}] is fully inside — add ${node.value}. Running sum ${total}`,
        state: snap({
          highlight: [node.id],
          phase: "query",
          query: [lo, hi],
          partial: total,
        }),
      }
      return
    }
    yield {
      line: 6,
      note: `[${node.l},${node.r}] overlaps the query — split`,
      state: snap({
        highlight: [node.id],
        phase: "query",
        query: [lo, hi],
        partial: total,
      }),
    }
    if (node.left) yield* query(node.left)
    if (node.right) yield* query(node.right)
  }

  yield* query(root)

  yield {
    line: 3,
    note: `Range sum [${lo}, ${hi}] = ${total}`,
    state: snap({
      phase: "query",
      query: [lo, hi],
      partial: total,
      answer: total,
    }),
  }
}

export function rangeSum(array: number[], l: number, r: number): number {
  let s = 0
  for (let i = l; i <= r; i++) s += array[i]
  return s
}
