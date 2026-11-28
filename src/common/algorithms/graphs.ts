import type { Frame, FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

export type GraphNode = { id: string; x: number; y: number }
export type GraphEdge = { from: string; to: string }
export type Graph = {
  directed: boolean
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export type NodeTone =
  | "default"
  | "active"
  | "visited"
  | "done"
  | "groupA"
  | "groupB"
  | "conflict"

export type GraphState = {
  graph: Graph
  tone: Record<string, NodeTone>
  /** Small badge under each node (in-degree, colour, finish time…). */
  badge: Record<string, string>
  /** Edges to emphasise, as "from->to". */
  activeEdges: string[]
  /** Edges drawn reversed (Kosaraju's transpose pass). */
  reversed?: boolean
  /** SCC index per node, for colouring components. */
  component?: Record<string, number>
  /** Named lists shown beside the graph (queue, stack, order…). */
  lists: { label: string; items: string[] }[]
  result?: string
}

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })
const ek = (a: string, b: string) => `${a}->${b}`

export function adjacency(g: Graph, reverse = false): Map<string, string[]> {
  const adj = new Map<string, string[]>(g.nodes.map((n) => [n.id, []]))
  for (const e of g.edges) {
    const [a, b] = reverse ? [e.to, e.from] : [e.from, e.to]
    adj.get(a)?.push(b)
    if (!g.directed) adj.get(b)?.push(a)
  }
  for (const list of adj.values()) list.sort()
  return adj
}

class GTracer {
  tone: Record<string, NodeTone> = {}
  badge: Record<string, string> = {}
  component?: Record<string, number>
  reversed = false
  result?: string
  constructor(public graph: Graph) {
    for (const n of graph.nodes) this.tone[n.id] = "default"
  }
  frame(
    line: number,
    note: string,
    lists: GraphState["lists"] = [],
    activeEdges: string[] = []
  ): Frame<GraphState> {
    return {
      line,
      note,
      state: {
        graph: this.graph,
        tone: { ...this.tone },
        badge: { ...this.badge },
        activeEdges,
        reversed: this.reversed,
        component: this.component ? { ...this.component } : undefined,
        lists: lists.map((l) => ({ label: l.label, items: [...l.items] })),
        result: this.result,
      },
    }
  }
}

// ---------------------------------------------------- Topological sort (Kahn)
export function* topoSort(g: Graph): FrameGenerator<GraphState> {
  const t = new GTracer(g)
  const adj = adjacency(g)
  const indeg: Record<string, number> = {}
  for (const n of g.nodes) indeg[n.id] = 0
  for (const e of g.edges) indeg[e.to]++
  for (const n of g.nodes) t.badge[n.id] = `in ${indeg[n.id]}`
  const queue = g.nodes
    .filter((n) => indeg[n.id] === 0)
    .map((n) => n.id)
    .sort()
  const order: string[] = []
  const lists = () => [
    { label: "Queue", items: queue },
    { label: "Order", items: order },
  ]
  for (const id of queue) t.tone[id] = "active"
  yield t.frame(
    1,
    `Start with in-degree-0 nodes: ${queue.join(", ") || "none"}`,
    lists()
  )
  while (queue.length) {
    const u = queue.shift() as string
    order.push(u)
    t.tone[u] = "done"
    yield t.frame(3, `Output ${u}`, lists())
    for (const v of adj.get(u) ?? []) {
      indeg[v]--
      t.badge[v] = `in ${indeg[v]}`
      if (indeg[v] === 0) {
        queue.push(v)
        t.tone[v] = "active"
      }
      yield t.frame(
        4,
        indeg[v] === 0
          ? `Remove ${u}→${v}: ${v} is now ready`
          : `Remove ${u}→${v}: ${v} still waits on ${indeg[v]}`,
        lists(),
        [ek(u, v)]
      )
    }
  }
  if (order.length < g.nodes.length) {
    for (const n of g.nodes)
      if (t.tone[n.id] !== "done") t.tone[n.id] = "conflict"
    t.result = "Cycle detected — no topological order exists"
  } else {
    t.result = `Order: ${order.join(" → ")}`
  }
  yield t.frame(5, t.result, lists())
}

// ---------------------------------------------------------- Kosaraju SCC
export function* kosaraju(g: Graph): FrameGenerator<GraphState> {
  const t = new GTracer(g)
  const adj = adjacency(g)
  const radj = adjacency(g, true)
  const seen = new Set<string>()
  const stack: string[] = []
  const lists = (extra: GraphState["lists"] = []) => [
    { label: "Finish stack", items: stack },
    ...extra,
  ]
  let clock = 0
  yield t.frame(
    0,
    "Pass 1: DFS on the original graph, recording finish order",
    lists()
  )

  function* dfs1(u: string, parent?: string): FrameGenerator<GraphState> {
    seen.add(u)
    t.tone[u] = "active"
    yield t.frame(1, `Visit ${u}`, lists(), parent ? [ek(parent, u)] : [])
    for (const v of adj.get(u) ?? []) {
      if (!seen.has(v)) yield* dfs1(v, u)
    }
    t.tone[u] = "visited"
    stack.push(u)
    t.badge[u] = `f${++clock}`
    yield t.frame(2, `${u} finished — push on stack`, lists())
  }
  for (const n of [...g.nodes].sort((a, b) => a.id.localeCompare(b.id))) {
    if (!seen.has(n.id)) yield* dfs1(n.id)
  }

  t.reversed = true
  for (const n of g.nodes) t.tone[n.id] = "default"
  t.component = {}
  yield t.frame(
    3,
    "Pass 2: reverse every edge, then DFS in decreasing finish time",
    lists()
  )
  seen.clear()
  const comps: string[][] = []
  function* dfs2(
    u: string,
    c: number,
    parent?: string
  ): FrameGenerator<GraphState> {
    seen.add(u)
    ;(t.component as Record<string, number>)[u] = c
    comps[c].push(u)
    t.tone[u] = "done"
    yield t.frame(
      4,
      `${u} joins component ${c + 1}`,
      lists([{ label: `SCC ${c + 1}`, items: comps[c] }]),
      parent ? [ek(u, parent)] : []
    )
    for (const v of radj.get(u) ?? []) {
      if (!seen.has(v)) yield* dfs2(v, c, u)
    }
  }
  while (stack.length) {
    const u = stack.pop() as string
    if (seen.has(u)) continue
    comps.push([])
    yield t.frame(4, `Pop ${u}: start component ${comps.length}`, lists())
    yield* dfs2(u, comps.length - 1)
  }
  t.result = `${comps.length} strongly connected component(s): ${comps
    .map((c) => `{${c.join(",")}}`)
    .join(" ")}`
  yield t.frame(5, t.result, lists())
}

// --------------------------------------------------- Bipartite check (BFS)
export function* bipartite(g: Graph): FrameGenerator<GraphState> {
  const t = new GTracer({ ...g, directed: false })
  const adj = adjacency({ ...g, directed: false })
  const color: Record<string, 0 | 1> = {}
  const queue: string[] = []
  const lists = () => [{ label: "Queue", items: queue }]
  for (const start of [...g.nodes].map((n) => n.id).sort()) {
    if (start in color) continue
    color[start] = 0
    t.tone[start] = "groupA"
    t.badge[start] = "A"
    queue.push(start)
    yield t.frame(1, `Colour ${start} with A and start BFS`, lists())
    while (queue.length) {
      const u = queue.shift() as string
      for (const v of adj.get(u) ?? []) {
        if (!(v in color)) {
          color[v] = color[u] === 0 ? 1 : 0
          t.tone[v] = color[v] === 0 ? "groupA" : "groupB"
          t.badge[v] = color[v] === 0 ? "A" : "B"
          queue.push(v)
          yield t.frame(
            3,
            `${v} gets the opposite colour of ${u} (${t.badge[v]})`,
            lists(),
            [ek(u, v)]
          )
        } else if (color[v] === color[u]) {
          t.tone[u] = "conflict"
          t.tone[v] = "conflict"
          t.result = `Not bipartite: ${u} and ${v} are adjacent with the same colour (odd cycle)`
          yield t.frame(4, t.result, lists(), [ek(u, v)])
          return
        }
      }
    }
  }
  const a = Object.keys(color)
    .filter((k) => color[k] === 0)
    .sort()
  const b = Object.keys(color)
    .filter((k) => color[k] === 1)
    .sort()
  t.result = `Bipartite: A = {${a.join(", ")}}, B = {${b.join(", ")}}`
  yield t.frame(5, t.result, lists())
}

// ---------------------------------------------------------------- Presets
const N = (id: string, x: number, y: number): GraphNode => ({ id, x, y })
const E = (s: string): GraphEdge[] =>
  s.split(" ").map((p) => {
    const [from, to] = p.split(">")
    return { from, to }
  })

export const GRAPH_PRESETS: Record<string, { label: string; graph: Graph }> = {
  courses: {
    label: "Course prerequisites (DAG)",
    graph: {
      directed: true,
      nodes: [
        N("Intro", 80, 80),
        N("Math", 80, 240),
        N("DS", 260, 80),
        N("Algo", 440, 160),
        N("DB", 260, 260),
        N("OS", 440, 320),
        N("ML", 620, 160),
        N("Capstone", 760, 260),
      ],
      edges: E(
        "Intro>DS Math>DS Math>DB DS>Algo DS>DB Algo>ML DB>OS Algo>OS ML>Capstone OS>Capstone"
      ),
    },
  },
  cyclic: {
    label: "Has a cycle",
    graph: {
      directed: true,
      nodes: [
        N("A", 100, 160),
        N("B", 280, 60),
        N("C", 460, 160),
        N("D", 280, 280),
        N("E", 640, 160),
      ],
      edges: E("A>B B>C C>D D>B C>E"),
    },
  },
  scc: {
    label: "Four SCCs",
    graph: {
      directed: true,
      nodes: [
        N("A", 80, 100),
        N("B", 240, 60),
        N("C", 200, 220),
        N("D", 400, 120),
        N("E", 560, 60),
        N("F", 560, 220),
        N("G", 720, 140),
        N("H", 400, 300),
      ],
      edges: E("A>B B>C C>A B>D D>E E>F F>D F>G C>H H>G"),
    },
  },
  grid: {
    label: "Even cycle (bipartite)",
    graph: {
      directed: false,
      nodes: [
        N("1", 120, 80),
        N("2", 320, 80),
        N("3", 520, 80),
        N("4", 120, 280),
        N("5", 320, 280),
        N("6", 520, 280),
      ],
      edges: E("1>2 2>3 4>5 5>6 1>4 2>5 3>6"),
    },
  },
  triangle: {
    label: "Odd cycle (not bipartite)",
    graph: {
      directed: false,
      nodes: [
        N("P", 140, 100),
        N("Q", 400, 60),
        N("R", 640, 120),
        N("S", 520, 300),
        N("T", 240, 300),
      ],
      edges: E("P>Q Q>R R>S S>T T>P"),
    },
  },
}

export const GRAPH_ALGOS = {
  topo: {
    name: "Topological Sort (Kahn)",
    summary:
      "Repeatedly output a node with no remaining incoming edges. If nodes are left over, the graph has a cycle.",
    complexity: "O(V + E)",
    presets: ["courses", "cyclic"],
    run: topoSort,
    pseudocode: [
      L("kahn(G):"),
      L("queue = nodes with in-degree 0", 1),
      L("while queue not empty:", 1),
      L("u = dequeue; append u to order", 2),
      L("for v in adj[u]: indeg[v]--; if 0, enqueue v", 2),
      L("if |order| < |V|: cycle!", 1),
    ],
  },
  scc: {
    name: "Strongly Connected Components (Kosaraju)",
    summary:
      "DFS once to get finish times, reverse all edges, then DFS in decreasing finish time — each tree is one SCC.",
    complexity: "O(V + E)",
    presets: ["scc", "cyclic", "courses"],
    run: kosaraju,
    pseudocode: [
      L("kosaraju(G):"),
      L("DFS(G): visit u, recurse on unvisited neighbours", 1),
      L("on finish: push u on stack", 2),
      L("Gᵀ = G with every edge reversed", 1),
      L("while stack: pop u; DFS(Gᵀ, u) marks one SCC", 1),
      L("return components", 1),
    ],
  },
  bipartite: {
    name: "Bipartite Check (2-colouring)",
    summary:
      "BFS colours each neighbour opposite to its parent. A same-colour edge means an odd cycle, so the graph is not bipartite.",
    complexity: "O(V + E)",
    presets: ["grid", "triangle"],
    run: bipartite,
    pseudocode: [
      L("isBipartite(G):"),
      L("for each uncoloured s: colour[s] = A; BFS", 1),
      L("for v in adj[u]:", 2),
      L("if uncoloured: colour[v] = opposite(colour[u])", 3),
      L("else if colour[v] == colour[u]: return false", 3),
      L("return true", 1),
    ],
  },
} as const

export type GraphAlgoId = keyof typeof GRAPH_ALGOS
