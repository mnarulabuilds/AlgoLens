import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type HullPoint = { id: number; x: number; y: number }

export type HullState = {
  points: HullPoint[]
  sorted: number[]
  lower: number[]
  upper: number[]
  hull: number[]
  current?: number
  considering?: [number, number, number]
  phase: "sort" | "lower" | "upper" | "done"
}

export const HULL_PSEUDOCODE: PseudocodeLine[] = [
  L("andrew(points):"),
  L("sort by x, then y", 1),
  L("build lower hull left → right", 1),
  L("while last two + p make a non-left turn: pop", 2),
  L("build upper hull right → left", 1),
  L("concatenate, dropping duplicate endpoints", 1),
]

export const HULL_PRESETS: Record<
  string,
  { label: string; points: HullPoint[] }
> = {
  scatter: {
    label: "Scattered cloud",
    points: [
      { id: 0, x: 40, y: 90 },
      { id: 1, x: 80, y: 40 },
      { id: 2, x: 120, y: 100 },
      { id: 3, x: 70, y: 150 },
      { id: 4, x: 160, y: 50 },
      { id: 5, x: 190, y: 130 },
      { id: 6, x: 110, y: 170 },
      { id: 7, x: 30, y: 140 },
      { id: 8, x: 210, y: 80 },
      { id: 9, x: 150, y: 90 },
    ],
  },
  square: {
    label: "Square with interior",
    points: [
      { id: 0, x: 40, y: 40 },
      { id: 1, x: 200, y: 40 },
      { id: 2, x: 200, y: 180 },
      { id: 3, x: 40, y: 180 },
      { id: 4, x: 120, y: 110 },
      { id: 5, x: 90, y: 80 },
    ],
  },
}

const cross = (o: HullPoint, a: HullPoint, b: HullPoint) =>
  (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)

function byId(points: HullPoint[]): Map<number, HullPoint> {
  return new Map(points.map((p) => [p.id, p]))
}

export function* andrewHull(points: HullPoint[]): FrameGenerator<HullState> {
  const pts = [...points]
  const map = byId(pts)
  const sorted = [...pts].sort((a, b) => a.x - b.x || a.y - b.y)
  const sortedIds = sorted.map((p) => p.id)
  const lower: number[] = []
  const upper: number[] = []

  const snap = (extra: Partial<HullState> = {}): HullState => ({
    points: pts,
    sorted: sortedIds,
    lower: [...lower],
    upper: [...upper],
    hull: extra.hull ?? [],
    current: extra.current,
    considering: extra.considering,
    phase: extra.phase ?? "sort",
  })

  yield {
    line: 1,
    note: `Sort ${pts.length} points by x, then y`,
    state: snap({ phase: "sort" }),
  }

  for (const p of sorted) {
    while (lower.length >= 2) {
      const a = map.get(lower[lower.length - 2]) as HullPoint
      const b = map.get(lower[lower.length - 1]) as HullPoint
      const turn = cross(a, b, p)
      yield {
        line: 3,
        note: `Lower: turn ${a.id}→${b.id}→${p.id} is ${
          turn <= 0 ? "right/collinear — pop" : "left — keep"
        }`,
        state: snap({
          phase: "lower",
          current: p.id,
          considering: [a.id, b.id, p.id],
        }),
      }
      if (turn > 0) break
      lower.pop()
    }
    lower.push(p.id)
    yield {
      line: 2,
      note: `Push ${p.id} onto the lower hull`,
      state: snap({ phase: "lower", current: p.id }),
    }
  }

  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i]
    while (upper.length >= 2) {
      const a = map.get(upper[upper.length - 2]) as HullPoint
      const b = map.get(upper[upper.length - 1]) as HullPoint
      const turn = cross(a, b, p)
      yield {
        line: 3,
        note: `Upper: turn ${a.id}→${b.id}→${p.id} is ${
          turn <= 0 ? "right/collinear — pop" : "left — keep"
        }`,
        state: snap({
          phase: "upper",
          current: p.id,
          considering: [a.id, b.id, p.id],
        }),
      }
      if (turn > 0) break
      upper.pop()
    }
    upper.push(p.id)
    yield {
      line: 4,
      note: `Push ${p.id} onto the upper hull`,
      state: snap({ phase: "upper", current: p.id }),
    }
  }

  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)]
  yield {
    line: 5,
    note: `Convex hull has ${hull.length} vertices: ${hull.join(" → ")}`,
    state: snap({ phase: "done", hull }),
  }
}

export function hullIds(points: HullPoint[]): number[] {
  let last: HullState | undefined
  for (const f of andrewHull(points)) last = f.state
  return last?.hull ?? []
}
