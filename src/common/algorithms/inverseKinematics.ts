import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export const IK_L1 = 70
export const IK_L2 = 60

export type IkSolution = { t1: number; t2: number; elbow: "up" | "down" }

export type IkState = {
  l1: number
  l2: number
  target: { x: number; y: number }
  origin: { x: number; y: number }
  dist?: number
  reachable: boolean
  t2?: number
  solutions: IkSolution[]
  chosen?: IkSolution
  stage: "target" | "reach" | "t2" | "t1" | "done"
}

export const IK_PSEUDOCODE: PseudocodeLine[] = [
  L("ik2(x, y, L1, L2):"),
  L("d = hypot(x, y); reachable iff |L1−L2| ≤ d ≤ L1+L2", 1),
  L("cos θ₂ = (d² − L1² − L2²) / (2 L1 L2)", 1),
  L("θ₂ = ±acos(cos θ₂)   // elbow-down / elbow-up", 1),
  L("θ₁ = atan2(y, x) − atan2(L2 sin θ₂, L1 + L2 cos θ₂)", 1),
]

export const IK_PRESETS: Record<
  string,
  { label: string; x: number; y: number }
> = {
  reach: { label: "Reachable target (90, 40)", x: 90, y: 40 },
  far: { label: "Too far (160, 20)", x: 160, y: 20 },
  near: { label: "Too close (8, 4)", x: 8, y: 4 },
  high: { label: "High target (20, 110)", x: 20, y: 110 },
}

export function solveIk(
  x: number,
  y: number,
  l1 = IK_L1,
  l2 = IK_L2
): { reachable: boolean; dist: number; solutions: IkSolution[] } {
  const dist = Math.hypot(x, y)
  const reachable = dist <= l1 + l2 + 1e-9 && dist >= Math.abs(l1 - l2) - 1e-9
  if (!reachable) return { reachable: false, dist, solutions: [] }
  const cosT2 = (dist * dist - l1 * l1 - l2 * l2) / (2 * l1 * l2)
  const clamped = Math.min(1, Math.max(-1, cosT2))
  const t2a = Math.acos(clamped)
  const t2b = -t2a
  const solutions: IkSolution[] = [t2a, t2b].map((t2) => {
    const t1 =
      Math.atan2(y, x) - Math.atan2(l2 * Math.sin(t2), l1 + l2 * Math.cos(t2))
    return { t1, t2, elbow: t2 >= 0 ? "up" : "down" }
  })
  return { reachable: true, dist, solutions }
}

export function fkPoint(sol: IkSolution, l1 = IK_L1, l2 = IK_L2) {
  const x1 = l1 * Math.cos(sol.t1)
  const y1 = l1 * Math.sin(sol.t1)
  return {
    joint: { x: x1, y: y1 },
    end: {
      x: x1 + l2 * Math.cos(sol.t1 + sol.t2),
      y: y1 + l2 * Math.sin(sol.t1 + sol.t2),
    },
  }
}

export function* inverseKinematics(
  x: number,
  y: number
): FrameGenerator<IkState> {
  const origin = { x: 0, y: 0 }
  const target = { x, y }
  const base: IkState = {
    l1: IK_L1,
    l2: IK_L2,
    target,
    origin,
    reachable: true,
    solutions: [],
    stage: "target",
  }

  yield {
    line: 0,
    note: `Target (${x}, ${y}). Link lengths L₁=${IK_L1}, L₂=${IK_L2}.`,
    state: { ...base, stage: "target" },
  }

  const { reachable, dist, solutions } = solveIk(x, y)
  yield {
    line: 1,
    note: reachable
      ? `Distance d = ${dist.toFixed(1)} is inside the annulus [${Math.abs(
          IK_L1 - IK_L2
        )}, ${IK_L1 + IK_L2}]`
      : `Distance d = ${dist.toFixed(1)} is outside the reachable annulus`,
    state: { ...base, dist, reachable, stage: "reach" },
  }

  if (!reachable) {
    yield {
      line: 1,
      note: "No joint angles can place the end-effector on this target.",
      state: { ...base, dist, reachable: false, stage: "done" },
    }
    return
  }

  const t2 = solutions[0].t2
  yield {
    line: 2,
    note: `θ₂ = ±${((Math.abs(t2) * 180) / Math.PI).toFixed(
      1
    )}° from the law of cosines`,
    state: { ...base, dist, reachable, t2, solutions, stage: "t2" },
  }

  yield {
    line: 4,
    note: `Two elbows: θ₁ = ${((solutions[0].t1 * 180) / Math.PI).toFixed(
      1
    )}° (up) and ${((solutions[1].t1 * 180) / Math.PI).toFixed(1)}° (down)`,
    state: {
      ...base,
      dist,
      reachable,
      t2,
      solutions,
      chosen: solutions[0],
      stage: "t1",
    },
  }

  yield {
    line: 4,
    note: "Both configurations reach the same target. Showing elbow-up.",
    state: {
      ...base,
      dist,
      reachable,
      t2,
      solutions,
      chosen: solutions[0],
      stage: "done",
    },
  }
}
