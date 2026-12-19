import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type FlowNode = { id: string; x: number; y: number }
export type FlowEdge = {
  from: string
  to: string
  cap: number
  flow: number
}

export type MaxFlowState = {
  nodes: FlowNode[]
  edges: FlowEdge[]
  path: string[]
  activeEdges: string[]
  bottleneck?: number
  maxFlow: number
  source: string
  sink: string
  result?: string
}

const LBL = L

export const MAXFLOW_PSEUDOCODE: PseudocodeLine[] = [
  LBL("edmondsKarp(G, s, t):"),
  LBL("flow = 0", 1),
  LBL("while BFS finds a path s → t in the residual graph:", 1),
  LBL("bottleneck = min residual capacity on the path", 2),
  LBL("augment every edge by bottleneck; flow += bottleneck", 2),
  LBL("return flow  // equals min-cut capacity", 1),
]

export type FlowPreset = {
  label: string
  source: string
  sink: string
  nodes: FlowNode[]
  edges: { from: string; to: string; cap: number }[]
}

export const MAXFLOW_PRESETS: Record<string, FlowPreset> = {
  textbook: {
    label: "CLRS textbook network",
    source: "s",
    sink: "t",
    nodes: [
      { id: "s", x: 60, y: 160 },
      { id: "a", x: 200, y: 70 },
      { id: "b", x: 200, y: 250 },
      { id: "c", x: 360, y: 70 },
      { id: "d", x: 360, y: 250 },
      { id: "t", x: 500, y: 160 },
    ],
    edges: [
      { from: "s", to: "a", cap: 16 },
      { from: "s", to: "b", cap: 13 },
      { from: "a", to: "b", cap: 10 },
      { from: "b", to: "a", cap: 4 },
      { from: "a", to: "c", cap: 12 },
      { from: "c", to: "b", cap: 9 },
      { from: "b", to: "d", cap: 14 },
      { from: "d", to: "c", cap: 7 },
      { from: "c", to: "t", cap: 20 },
      { from: "d", to: "t", cap: 4 },
    ],
  },
  simple: {
    label: "Two paths",
    source: "s",
    sink: "t",
    nodes: [
      { id: "s", x: 70, y: 150 },
      { id: "a", x: 230, y: 70 },
      { id: "b", x: 230, y: 230 },
      { id: "t", x: 400, y: 150 },
    ],
    edges: [
      { from: "s", to: "a", cap: 3 },
      { from: "s", to: "b", cap: 2 },
      { from: "a", to: "t", cap: 2 },
      { from: "b", to: "t", cap: 3 },
      { from: "a", to: "b", cap: 1 },
    ],
  },
}

type Residual = Map<string, Map<string, number>>

function addResidual(res: Residual, u: string, v: string, cap: number) {
  if (!res.has(u)) res.set(u, new Map())
  if (!res.has(v)) res.set(v, new Map())
  res.get(u)!.set(v, (res.get(u)!.get(v) ?? 0) + cap)
  if (!res.get(v)!.has(u)) res.get(v)!.set(u, 0)
}

function bfsPath(
  res: Residual,
  s: string,
  t: string
): { parent: Map<string, string>; path: string[] } | null {
  const parent = new Map<string, string>()
  const q = [s]
  parent.set(s, s)
  while (q.length) {
    const u = q.shift() as string
    const nbrs = [...(res.get(u)?.entries() ?? [])]
      .filter(([, cap]) => cap > 0)
      .map(([v]) => v)
      .sort()
    for (const v of nbrs) {
      if (parent.has(v)) continue
      parent.set(v, u)
      if (v === t) {
        const path: string[] = [t]
        let x = t
        while (x !== s) {
          x = parent.get(x) as string
          path.push(x)
        }
        path.reverse()
        return { parent, path }
      }
      q.push(v)
    }
  }
  return null
}

export function* edmondsKarp(preset: FlowPreset): FrameGenerator<MaxFlowState> {
  const edges: FlowEdge[] = preset.edges.map((e) => ({ ...e, flow: 0 }))
  const res: Residual = new Map()
  for (const n of preset.nodes) res.set(n.id, new Map())
  for (const e of edges) addResidual(res, e.from, e.to, e.cap)

  let maxFlow = 0
  const snap = (extra: Partial<MaxFlowState> = {}): MaxFlowState => ({
    nodes: preset.nodes,
    edges: edges.map((e) => ({ ...e })),
    path: extra.path ?? [],
    activeEdges: extra.activeEdges ?? [],
    bottleneck: extra.bottleneck,
    maxFlow,
    source: preset.source,
    sink: preset.sink,
    result: extra.result,
  })

  yield {
    line: 1,
    note: `Start with zero flow. Source ${preset.source}, sink ${preset.sink}.`,
    state: snap(),
  }

  while (true) {
    const found = bfsPath(res, preset.source, preset.sink)
    if (!found) break
    const { path } = found
    const activeEdges = path.slice(0, -1).map((u, i) => `${u}->${path[i + 1]}`)
    let bottleneck = Infinity
    for (let i = 0; i < path.length - 1; i++) {
      const cap = res.get(path[i])?.get(path[i + 1]) ?? 0
      bottleneck = Math.min(bottleneck, cap)
    }
    yield {
      line: 2,
      note: `BFS residual path ${path.join(
        " → "
      )} with bottleneck ${bottleneck}`,
      state: snap({ path, activeEdges, bottleneck }),
    }

    for (let i = 0; i < path.length - 1; i++) {
      const u = path[i]
      const v = path[i + 1]
      res.get(u)!.set(v, (res.get(u)!.get(v) ?? 0) - bottleneck)
      res.get(v)!.set(u, (res.get(v)!.get(u) ?? 0) + bottleneck)
      const forward = edges.find((e) => e.from === u && e.to === v)
      const reverse = edges.find((e) => e.from === v && e.to === u)
      if (forward) forward.flow += bottleneck
      else if (reverse) reverse.flow -= bottleneck
    }
    maxFlow += bottleneck
    yield {
      line: 4,
      note: `Augment by ${bottleneck}. Current max flow ${maxFlow}`,
      state: snap({ path, activeEdges, bottleneck }),
    }
  }

  yield {
    line: 5,
    note: `No residual s–t path left. Maximum flow = ${maxFlow}`,
    state: snap({ result: `Maximum flow = ${maxFlow}` }),
  }
}

export function maxFlowValue(preset: FlowPreset): number {
  let last = 0
  for (const f of edmondsKarp(preset)) last = f.state.maxFlow
  return last
}
