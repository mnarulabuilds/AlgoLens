import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

export type DHValue = {
  label: string
  value: number | string
  visibility: "public" | "alice" | "bob" | "shared"
}

export type DHState = {
  values: DHValue[]
  /** Who is acting: highlights a lane. */
  actor: "public" | "alice" | "bob" | "eve" | "both"
  /** Square-and-multiply trace for the current exponentiation. */
  powTrace?: string[]
  /** Message on the wire, if any. */
  wire?: { from: "alice" | "bob"; label: string; value: number }
}

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

/** Modular exponentiation by squaring, with a human-readable trace. */
export function modPow(
  base: number,
  exp: number,
  mod: number
): { result: number; trace: string[] } {
  let result = 1
  let b = base % mod
  let e = exp
  const trace: string[] = []
  while (e > 0) {
    if (e & 1) {
      const prev = result
      result = (result * b) % mod
      trace.push(`bit 1: result = ${prev}·${b} mod ${mod} = ${result}`)
    } else {
      trace.push(`bit 0: skip`)
    }
    const prevB = b
    b = (b * b) % mod
    e >>= 1
    if (e > 0) trace.push(`square: ${prevB}² mod ${mod} = ${b}`)
  }
  return { result, trace }
}

export function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}

export function* diffieHellman(
  p: number,
  g: number,
  a: number,
  b: number
): FrameGenerator<DHState> {
  const values: DHValue[] = []
  const snap = (actor: DHState["actor"], extra: Partial<DHState> = {}) => ({
    values: values.map((v) => ({ ...v })),
    actor,
    ...extra,
  })
  values.push(
    { label: "p (prime)", value: p, visibility: "public" },
    { label: "g (generator)", value: g, visibility: "public" }
  )
  yield {
    line: 1,
    note: `Alice and Bob publicly agree on p = ${p} and g = ${g}`,
    state: snap("public"),
  }
  values.push({ label: "a (Alice's secret)", value: a, visibility: "alice" })
  yield {
    line: 2,
    note: `Alice picks a secret a = ${a} and never sends it`,
    state: snap("alice"),
  }
  const A = modPow(g, a, p)
  values.push({ label: "A = gᵃ mod p", value: A.result, visibility: "public" })
  yield {
    line: 3,
    note: `Alice computes A = ${g}^${a} mod ${p} = ${A.result}`,
    state: snap("alice", { powTrace: A.trace }),
  }
  values.push({ label: "b (Bob's secret)", value: b, visibility: "bob" })
  yield { line: 2, note: `Bob picks a secret b = ${b}`, state: snap("bob") }
  const B = modPow(g, b, p)
  values.push({ label: "B = gᵇ mod p", value: B.result, visibility: "public" })
  yield {
    line: 3,
    note: `Bob computes B = ${g}^${b} mod ${p} = ${B.result}`,
    state: snap("bob", { powTrace: B.trace }),
  }
  yield {
    line: 4,
    note: `Alice sends A = ${A.result} over the open network`,
    state: snap("alice", {
      wire: { from: "alice", label: "A", value: A.result },
    }),
  }
  yield {
    line: 4,
    note: `Bob sends B = ${B.result} over the open network`,
    state: snap("bob", { wire: { from: "bob", label: "B", value: B.result } }),
  }
  const sA = modPow(B.result, a, p)
  yield {
    line: 5,
    note: `Alice computes s = Bᵃ mod p = ${B.result}^${a} mod ${p} = ${sA.result}`,
    state: snap("alice", { powTrace: sA.trace }),
  }
  const sB = modPow(A.result, b, p)
  yield {
    line: 6,
    note: `Bob computes s = Aᵇ mod p = ${A.result}^${b} mod ${p} = ${sB.result}`,
    state: snap("bob", { powTrace: sB.trace }),
  }
  values.push({
    label: "s (shared secret)",
    value: sA.result,
    visibility: "shared",
  })
  yield {
    line: 7,
    note:
      sA.result === sB.result
        ? `Both get s = ${sA.result} because (gᵃ)ᵇ = (gᵇ)ᵃ. Eve only saw p, g, A, B — recovering a or b is the discrete-log problem.`
        : "Mismatch — check inputs",
    state: snap("both"),
  }
}

export const DH_PSEUDOCODE: PseudocodeLine[] = [
  L("diffieHellman():"),
  L("agree publicly on prime p and generator g", 1),
  L("each side picks a private exponent (a, b)", 1),
  L("A = g^a mod p ; B = g^b mod p", 1),
  L("exchange A and B in the clear", 1),
  L("Alice: s = B^a mod p", 1),
  L("Bob:   s = A^b mod p", 1),
  L("s is identical — use it as a symmetric key", 1),
]
