import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type AvlNodeView = {
  id: number
  value: number
  height: number
  balance: number
  x: number
  y: number
  left: number | null
  right: number | null
}

export type AvlState = {
  nodes: AvlNodeView[]
  rootId: number | null
  highlight: number[]
  inserted?: number
  rotation?: "LL" | "RR" | "LR" | "RL"
  inorder: number[]
}

type Node = {
  id: number
  value: number
  height: number
  left: Node | null
  right: Node | null
  parent: Node | null
}

const heightOf = (n: Node | null) => n?.height ?? 0
const balanceOf = (n: Node) => heightOf(n.left) - heightOf(n.right)

function refresh(n: Node) {
  n.height = 1 + Math.max(heightOf(n.left), heightOf(n.right))
}

function layout(root: Node | null): AvlNodeView[] {
  const nodes: AvlNodeView[] = []
  let i = 0
  const walk = (n: Node | null, depth: number) => {
    if (!n) return
    walk(n.left, depth + 1)
    nodes.push({
      id: n.id,
      value: n.value,
      height: n.height,
      balance: balanceOf(n),
      x: 40 + i * 58,
      y: 48 + depth * 88,
      left: n.left?.id ?? null,
      right: n.right?.id ?? null,
    })
    i++
    walk(n.right, depth + 1)
  }
  walk(root, 0)
  return nodes
}

function inorder(root: Node | null): number[] {
  const out: number[] = []
  const walk = (n: Node | null) => {
    if (!n) return
    walk(n.left)
    out.push(n.value)
    walk(n.right)
  }
  walk(root)
  return out
}

export const AVL_PSEUDOCODE: PseudocodeLine[] = [
  L("insert(node, key):"),
  L("BST insert, then walk back up", 1),
  L("update height; balance = h(left) − h(right)", 1),
  L("if balance > 1 and key < left.key: LL → rotate right", 1),
  L("if balance < −1 and key > right.key: RR → rotate left", 1),
  L("if balance > 1 and key > left.key: LR → left then right", 1),
  L("if balance < −1 and key < right.key: RL → right then left", 1),
]

export const AVL_PRESETS: Record<string, { label: string; keys: number[] }> = {
  ll: { label: "LL case: 30, 20, 10", keys: [30, 20, 10] },
  rr: { label: "RR case: 10, 20, 30", keys: [10, 20, 30] },
  lr: { label: "LR case: 30, 10, 20", keys: [30, 10, 20] },
  rl: { label: "RL case: 10, 30, 20", keys: [10, 30, 20] },
  mixed: {
    label: "Mixed: 10, 20, 30, 40, 50, 25",
    keys: [10, 20, 30, 40, 50, 25],
  },
}

export function* avlInsert(keys: number[]): FrameGenerator<AvlState> {
  let root: Node | null = null
  let nextId = 1
  const snap = (extra: Partial<AvlState> = {}): AvlState => ({
    nodes: layout(root),
    rootId: root?.id ?? null,
    highlight: extra.highlight ?? [],
    inorder: inorder(root),
    inserted: extra.inserted,
    rotation: extra.rotation,
  })

  const attach = (parent: Node, child: Node, left: boolean) => {
    child.parent = parent
    if (left) parent.left = child
    else parent.right = child
  }

  const rotateRight = (y: Node): Node => {
    const x = y.left as Node
    const p = y.parent
    y.left = x.right
    if (x.right) x.right.parent = y
    x.right = y
    y.parent = x
    x.parent = p
    if (!p) root = x
    else if (p.left === y) p.left = x
    else p.right = x
    refresh(y)
    refresh(x)
    return x
  }

  const rotateLeft = (x: Node): Node => {
    const y = x.right as Node
    const p = x.parent
    x.right = y.left
    if (y.left) y.left.parent = x
    y.left = x
    x.parent = y
    y.parent = p
    if (!p) root = y
    else if (p.left === x) p.left = y
    else p.right = y
    refresh(x)
    refresh(y)
    return y
  }

  yield {
    line: 0,
    note: "Empty AVL tree. Each insert keeps every node’s |balance| ≤ 1.",
    state: snap(),
  }

  function* insertKey(
    node: Node | null,
    key: number
  ): Generator<
    { line?: number; note?: string; state: AvlState },
    Node,
    undefined
  > {
    if (!node) {
      const created: Node = {
        id: nextId++,
        value: key,
        height: 1,
        left: null,
        right: null,
        parent: null,
      }
      root = created
      yield {
        line: 1,
        note: `Insert ${key} as the root`,
        state: snap({ highlight: [created.id], inserted: key }),
      }
      return created
    }

    let cur: Node | null = node
    while (cur) {
      if (key === cur.value) {
        yield {
          line: 1,
          note: `${key} is already in the tree — skip duplicate`,
          state: snap({ highlight: [cur.id], inserted: key }),
        }
        return root as Node
      }
      const goLeft: boolean = key < cur.value
      const child: Node | null = goLeft ? cur.left : cur.right
      if (!child) {
        const created: Node = {
          id: nextId++,
          value: key,
          height: 1,
          left: null,
          right: null,
          parent: null,
        }
        attach(cur, created, goLeft)
        yield {
          line: 1,
          note: `Insert ${key} as a BST leaf under ${cur.value}`,
          state: snap({ highlight: [created.id], inserted: key }),
        }
        break
      }
      cur = child
    }

    let walk: Node | null = cur
    while (walk) {
      refresh(walk)
      const bal = balanceOf(walk)
      yield {
        line: 2,
        note: `Node ${walk.value}: height ${walk.height}, balance ${bal}`,
        state: snap({ highlight: [walk.id], inserted: key }),
      }

      let next: Node = walk
      if (bal > 1 && walk.left && key < walk.left.value) {
        yield {
          line: 3,
          note: `LL imbalance at ${walk.value} — rotate right`,
          state: snap({
            highlight: [walk.id, walk.left.id],
            inserted: key,
            rotation: "LL",
          }),
        }
        next = rotateRight(walk)
        yield {
          line: 3,
          note: `After right rotation, subtree root is ${next.value}`,
          state: snap({ highlight: [next.id], inserted: key, rotation: "LL" }),
        }
      } else if (bal < -1 && walk.right && key > walk.right.value) {
        yield {
          line: 4,
          note: `RR imbalance at ${walk.value} — rotate left`,
          state: snap({
            highlight: [walk.id, walk.right.id],
            inserted: key,
            rotation: "RR",
          }),
        }
        next = rotateLeft(walk)
        yield {
          line: 4,
          note: `After left rotation, subtree root is ${next.value}`,
          state: snap({ highlight: [next.id], inserted: key, rotation: "RR" }),
        }
      } else if (bal > 1 && walk.left && key > walk.left.value) {
        yield {
          line: 5,
          note: `LR imbalance at ${walk.value} — left-rotate ${walk.left.value}, then right-rotate ${walk.value}`,
          state: snap({
            highlight: [walk.id, walk.left.id],
            inserted: key,
            rotation: "LR",
          }),
        }
        rotateLeft(walk.left)
        next = rotateRight(walk)
        yield {
          line: 5,
          note: `LR double rotation complete; subtree root is ${next.value}`,
          state: snap({ highlight: [next.id], inserted: key, rotation: "LR" }),
        }
      } else if (bal < -1 && walk.right && key < walk.right.value) {
        yield {
          line: 6,
          note: `RL imbalance at ${walk.value} — right-rotate ${walk.right.value}, then left-rotate ${walk.value}`,
          state: snap({
            highlight: [walk.id, walk.right.id],
            inserted: key,
            rotation: "RL",
          }),
        }
        rotateRight(walk.right)
        next = rotateLeft(walk)
        yield {
          line: 6,
          note: `RL double rotation complete; subtree root is ${next.value}`,
          state: snap({ highlight: [next.id], inserted: key, rotation: "RL" }),
        }
      }
      walk = next.parent
    }
    return root as Node
  }

  for (const key of keys) {
    root = yield* insertKey(root, key)
  }

  yield {
    line: 0,
    note: `Done. Inorder: ${inorder(root).join(", ")}`,
    state: snap(),
  }
}

function lastState(keys: number[]): AvlState | undefined {
  let last: AvlState | undefined
  for (const f of avlInsert(keys)) last = f.state
  return last
}

export function avlInorder(keys: number[]): number[] {
  return lastState(keys)?.inorder ?? []
}

export function avlIsBalanced(keys: number[]): boolean {
  const last = lastState(keys)
  if (!last) return true
  return last.nodes.every((n) => Math.abs(n.balance) <= 1)
}
