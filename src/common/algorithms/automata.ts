import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type AutoKind = "dfa" | "nfa"

export type AutoStateNode = {
  id: string
  x: number
  y: number
  accept: boolean
}

export type AutoTransition = {
  from: string
  to: string
  symbol: string
}

export type AutomataState = {
  kind: AutoKind
  input: string
  index: number
  nodes: AutoStateNode[]
  transitions: AutoTransition[]
  start: string
  active: string[]
  consumed: string
  accepted?: boolean
  result?: string
}

export const DFA_PSEUDOCODE: PseudocodeLine[] = [
  L("runDFA(δ, q0, F, w):"),
  L("q = q0", 1),
  L("for symbol a in w: q = δ(q, a)", 1),
  L("accept iff q ∈ F", 1),
]

export const NFA_PSEUDOCODE: PseudocodeLine[] = [
  L("runNFA(δ, q0, F, w):"),
  L("S = ε-closure({q0})", 1),
  L("for symbol a in w:", 1),
  L("S = ε-closure(move(S, a))", 2),
  L("accept iff S ∩ F ≠ ∅", 1),
]

export type AutomataPreset = {
  label: string
  kind: AutoKind
  input: string
  start: string
  nodes: AutoStateNode[]
  transitions: AutoTransition[]
}

export function automataAlphabet(preset: AutomataPreset): string[] {
  return [
    ...new Set(
      preset.transitions.map((t) => t.symbol).filter((symbol) => symbol !== "ε")
    ),
  ]
}

export function groupedAutomataTransitions(
  transitions: AutoTransition[]
): { from: string; to: string; symbols: string[] }[] {
  const groups: { from: string; to: string; symbols: string[] }[] = []
  const index = new Map<string, number>()
  for (const t of transitions) {
    const key = `${t.from}->${t.to}`
    const existing = index.get(key)
    if (existing === undefined) {
      index.set(key, groups.length)
      groups.push({ from: t.from, to: t.to, symbols: [t.symbol] })
    } else if (!groups[existing].symbols.includes(t.symbol)) {
      groups[existing].symbols.push(t.symbol)
    }
  }
  return groups
}

export const AUTOMATA_PRESETS: Record<string, AutomataPreset> = {
  ends01: {
    label: "DFA: strings ending in 01",
    kind: "dfa",
    input: "10101",
    start: "q0",
    nodes: [
      { id: "q0", x: 80, y: 140, accept: false },
      { id: "q1", x: 240, y: 140, accept: false },
      { id: "q2", x: 400, y: 140, accept: true },
    ],
    transitions: [
      { from: "q0", to: "q1", symbol: "0" },
      { from: "q0", to: "q0", symbol: "1" },
      { from: "q1", to: "q1", symbol: "0" },
      { from: "q1", to: "q2", symbol: "1" },
      { from: "q2", to: "q1", symbol: "0" },
      { from: "q2", to: "q0", symbol: "1" },
    ],
  },
  evenA: {
    label: "DFA: even number of a's",
    kind: "dfa",
    input: "abbaa",
    start: "even",
    nodes: [
      { id: "even", x: 120, y: 140, accept: true },
      { id: "odd", x: 320, y: 140, accept: false },
    ],
    transitions: [
      { from: "even", to: "odd", symbol: "a" },
      { from: "odd", to: "even", symbol: "a" },
      { from: "even", to: "even", symbol: "b" },
      { from: "odd", to: "odd", symbol: "b" },
    ],
  },
  contains01: {
    label: "NFA: strings containing 01",
    kind: "nfa",
    input: "1101",
    start: "q0",
    nodes: [
      { id: "q0", x: 80, y: 140, accept: false },
      { id: "q1", x: 240, y: 140, accept: false },
      { id: "q2", x: 400, y: 140, accept: true },
    ],
    transitions: [
      { from: "q0", to: "q0", symbol: "0" },
      { from: "q0", to: "q0", symbol: "1" },
      { from: "q0", to: "q1", symbol: "0" },
      { from: "q1", to: "q2", symbol: "1" },
      { from: "q2", to: "q2", symbol: "0" },
      { from: "q2", to: "q2", symbol: "1" },
    ],
  },
  epsilon: {
    label: "NFA with ε: a* b*",
    kind: "nfa",
    input: "aaabb",
    start: "s",
    nodes: [
      { id: "s", x: 90, y: 140, accept: false },
      { id: "a", x: 240, y: 80, accept: false },
      { id: "b", x: 240, y: 200, accept: true },
    ],
    transitions: [
      { from: "s", to: "a", symbol: "ε" },
      { from: "s", to: "b", symbol: "ε" },
      { from: "a", to: "a", symbol: "a" },
      { from: "a", to: "b", symbol: "ε" },
      { from: "b", to: "b", symbol: "b" },
    ],
  },
}

function closure(
  start: Iterable<string>,
  transitions: AutoTransition[]
): Set<string> {
  const out = new Set(start)
  const stack = [...out]
  while (stack.length) {
    const u = stack.pop() as string
    for (const t of transitions) {
      if (t.from === u && t.symbol === "ε" && !out.has(t.to)) {
        out.add(t.to)
        stack.push(t.to)
      }
    }
  }
  return out
}

function move(
  states: Set<string>,
  symbol: string,
  transitions: AutoTransition[]
): Set<string> {
  const out = new Set<string>()
  for (const t of transitions) {
    if (t.symbol === symbol && states.has(t.from)) out.add(t.to)
  }
  return out
}

export function* runAutomata(
  preset: AutomataPreset,
  input = preset.input
): FrameGenerator<AutomataState> {
  const acceptIds = new Set(
    preset.nodes.filter((n) => n.accept).map((n) => n.id)
  )
  const snap = (
    index: number,
    active: string[],
    extra: Partial<AutomataState> = {}
  ): AutomataState => ({
    kind: preset.kind,
    input,
    index,
    nodes: preset.nodes,
    transitions: preset.transitions,
    start: preset.start,
    active,
    consumed: input.slice(0, index),
    ...extra,
  })

  if (preset.kind === "dfa") {
    let q = preset.start
    yield {
      line: 1,
      note: `Start in ${q}`,
      state: snap(0, [q]),
    }
    for (let i = 0; i < input.length; i++) {
      const a = input[i]
      const next = preset.transitions.find(
        (t) => t.from === q && t.symbol === a
      )
      if (!next) {
        yield {
          line: 2,
          note: `No transition from ${q} on '${a}' — reject`,
          state: snap(i, [q], { accepted: false, result: "Rejected" }),
        }
        return
      }
      q = next.to
      yield {
        line: 2,
        note: `Read '${a}': ${next.from} → ${q}`,
        state: snap(i + 1, [q]),
      }
    }
    const accepted = acceptIds.has(q)
    yield {
      line: 3,
      note: accepted
        ? `Ended in accept state ${q} — accept "${input}"`
        : `Ended in ${q}, not accepting — reject "${input}"`,
      state: snap(input.length, [q], {
        accepted,
        result: accepted ? "Accepted" : "Rejected",
      }),
    }
    return
  }

  let S = closure([preset.start], preset.transitions)
  yield {
    line: 1,
    note: `ε-closure of start = {${[...S].sort().join(", ")}}`,
    state: snap(0, [...S].sort()),
  }
  for (let i = 0; i < input.length; i++) {
    const a = input[i]
    S = closure(move(S, a, preset.transitions), preset.transitions)
    yield {
      line: 3,
      note: `Read '${a}': active set {${[...S].sort().join(", ") || "∅"}}`,
      state: snap(i + 1, [...S].sort()),
    }
  }
  const accepted = [...S].some((id) => acceptIds.has(id))
  yield {
    line: 4,
    note: accepted
      ? `Active set intersects accept states — accept "${input}"`
      : `No accept state is active — reject "${input}"`,
    state: snap(input.length, [...S].sort(), {
      accepted,
      result: accepted ? "Accepted" : "Rejected",
    }),
  }
}

export function automataAccepts(
  preset: AutomataPreset,
  input: string
): boolean {
  let last: AutomataState | undefined
  for (const f of runAutomata(preset, input)) last = f.state
  return Boolean(last?.accepted)
}
