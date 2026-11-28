import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

export type DeadlockState = {
  processes: string[]
  resources: string[]
  allocation: number[][]
  request: number[][]
  work: number[]
  finish: boolean[]
  /** Process currently being checked. */
  checking?: number
  /** Whether its request fits in Work. */
  fits?: boolean
  order: string[]
  deadlocked?: string[]
}

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })
const fitsIn = (req: number[], work: number[]) =>
  req.every((r, k) => r <= work[k])

export function* detectDeadlock(
  available: number[],
  allocation: number[][],
  request: number[][]
): FrameGenerator<DeadlockState> {
  const n = allocation.length
  const processes = Array.from({ length: n }, (_, i) => `P${i}`)
  const resources = available.map((_, k) => String.fromCharCode(65 + k))
  const work = [...available]
  const finish = allocation.map((row) => row.every((x) => x === 0))
  const order: string[] = []
  const snap = (extra: Partial<DeadlockState> = {}): DeadlockState => ({
    processes,
    resources,
    allocation,
    request,
    work: [...work],
    finish: [...finish],
    order: [...order],
    ...extra,
  })
  yield {
    line: 1,
    note: `Work = Available = [${work.join(
      ", "
    )}]; processes holding nothing start finished`,
    state: snap(),
  }
  let progress = true
  while (progress) {
    progress = false
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue
      const ok = fitsIn(request[i], work)
      yield {
        line: 2,
        note: ok
          ? `P${i} requests [${request[i].join(", ")}] ≤ Work [${work.join(
              ", "
            )}] — it can finish`
          : `P${i} requests [${request[i].join(
              ", "
            )}] — more than Work [${work.join(", ")}], must wait`,
        state: snap({ checking: i, fits: ok }),
      }
      if (ok) {
        for (let k = 0; k < work.length; k++) work[k] += allocation[i][k]
        finish[i] = true
        order.push(`P${i}`)
        progress = true
        yield {
          line: 3,
          note: `P${i} finishes and releases [${allocation[i].join(
            ", "
          )}] → Work = [${work.join(", ")}]`,
          state: snap({ checking: i, fits: true }),
        }
      }
    }
  }
  const deadlocked = processes.filter((_, i) => !finish[i])
  yield {
    line: 5,
    note: deadlocked.length
      ? `Deadlock! ${deadlocked.join(", ")} can never be satisfied`
      : `No deadlock — a safe completion order is ${
          order.join(" → ") || "trivial"
        }`,
    state: snap({ deadlocked }),
  }
}

export const DEADLOCK_PRESETS = {
  safe: {
    label: "No deadlock",
    available: [0, 0, 0],
    allocation: [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 3],
      [2, 1, 1],
      [0, 0, 2],
    ],
    request: [
      [0, 0, 0],
      [2, 0, 2],
      [0, 0, 0],
      [1, 0, 0],
      [0, 0, 2],
    ],
  },
  deadlock: {
    label: "Deadlock",
    available: [0, 0, 0],
    allocation: [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 3],
      [2, 1, 1],
      [0, 0, 2],
    ],
    request: [
      [0, 0, 0],
      [2, 0, 2],
      [0, 0, 1],
      [1, 0, 0],
      [0, 0, 2],
    ],
  },
  cycle: {
    label: "Classic 2-process cycle",
    available: [0, 0],
    allocation: [
      [1, 0],
      [0, 1],
    ],
    request: [
      [0, 1],
      [1, 0],
    ],
  },
} as const

export const DEADLOCK_PSEUDOCODE: PseudocodeLine[] = [
  L("detect(Available, Allocation, Request):"),
  L("Work = Available; Finish[i] = (Allocation[i] == 0)", 1),
  L("find i with !Finish[i] and Request[i] ≤ Work", 1),
  L("Work += Allocation[i]; Finish[i] = true; repeat", 2),
  L("if no such i:", 1),
  L("every i with !Finish[i] is deadlocked", 2),
]
