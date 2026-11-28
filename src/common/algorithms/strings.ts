import type { Frame, FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

export type StringMatchState = {
  text: string
  pattern: string
  /** Where the pattern is currently aligned in the text. */
  offset: number
  /** Index in the pattern being compared (or -1). */
  j: number
  result: "match" | "mismatch" | null
  found: number[]
  comparisons: number
  /** KMP failure function, filled progressively. */
  lps?: (number | null)[]
  /** Index into the pattern while building lps. */
  lpsI?: number
  lpsLen?: number
  /** Rabin–Karp hashes. */
  patternHash?: number
  windowHash?: number
  spurious?: number
}

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

class Tracer {
  found: number[] = []
  comparisons = 0
  lps?: (number | null)[]
  patternHash?: number
  windowHash?: number
  spurious = 0
  constructor(public text: string, public pattern: string) {}

  frame(
    line: number,
    note: string,
    offset: number,
    j = -1,
    result: StringMatchState["result"] = null,
    extra: Partial<StringMatchState> = {}
  ): Frame<StringMatchState> {
    return {
      line,
      note,
      state: {
        text: this.text,
        pattern: this.pattern,
        offset,
        j,
        result,
        found: [...this.found],
        comparisons: this.comparisons,
        lps: this.lps ? [...this.lps] : undefined,
        patternHash: this.patternHash,
        windowHash: this.windowHash,
        spurious: this.spurious,
        ...extra,
      },
    }
  }
}

export function* kmp(
  text: string,
  pattern: string
): FrameGenerator<StringMatchState> {
  const t = new Tracer(text, pattern)
  const m = pattern.length
  const n = text.length
  t.lps = new Array(m).fill(null)
  if (m === 0) {
    yield t.frame(9, "Empty pattern", 0)
    return
  }
  t.lps[0] = 0
  yield t.frame(1, "Build the failure table: lps[0] = 0", 0, -1, null, {
    lpsI: 0,
  })
  let len = 0
  let i = 1
  while (i < m) {
    t.comparisons++
    if (pattern[i] === pattern[len]) {
      len++
      t.lps[i] = len
      yield t.frame(
        2,
        `'${pattern[i]}' extends a border → lps[${i}] = ${len}`,
        0,
        -1,
        null,
        { lpsI: i, lpsLen: len }
      )
      i++
    } else if (len > 0) {
      yield t.frame(
        3,
        `'${pattern[i]}' ≠ '${pattern[len]}' → fall back to lps[${len - 1}] = ${
          t.lps[len - 1]
        }`,
        0,
        -1,
        null,
        { lpsI: i, lpsLen: len }
      )
      len = t.lps[len - 1] ?? 0
    } else {
      t.lps[i] = 0
      yield t.frame(3, `No border ends at ${i} → lps[${i}] = 0`, 0, -1, null, {
        lpsI: i,
        lpsLen: 0,
      })
      i++
    }
  }
  yield t.frame(4, `Failure table ready: [${t.lps.join(", ")}]`, 0)
  let ti = 0
  let j = 0
  while (ti < n) {
    t.comparisons++
    const offset = ti - j
    if (text[ti] === pattern[j]) {
      yield t.frame(
        5,
        `text[${ti}] = '${text[ti]}' matches pattern[${j}]`,
        offset,
        j,
        "match"
      )
      ti++
      j++
      if (j === m) {
        t.found.push(ti - m)
        yield t.frame(
          6,
          `Match found at index ${ti - m}!`,
          ti - m,
          m - 1,
          "match"
        )
        j = t.lps[m - 1] ?? 0
      }
    } else {
      yield t.frame(
        7,
        `text[${ti}] = '${text[ti]}' ≠ pattern[${j}] = '${pattern[j]}'`,
        offset,
        j,
        "mismatch"
      )
      if (j > 0) {
        const nj = t.lps[j - 1] ?? 0
        yield t.frame(
          8,
          `Shift pattern using lps[${j - 1}] = ${nj} — no re-reading of text`,
          ti - nj,
          -1
        )
        j = nj
      } else {
        ti++
      }
    }
  }
  yield t.frame(
    9,
    t.found.length
      ? `Done: ${t.found.length} match(es) at [${t.found.join(", ")}], ${
          t.comparisons
        } comparisons`
      : `Done: no match, ${t.comparisons} comparisons`,
    Math.max(0, n - m)
  )
}

export const RK_BASE = 256
export const RK_MOD = 101

export function* rabinKarp(
  text: string,
  pattern: string
): FrameGenerator<StringMatchState> {
  const t = new Tracer(text, pattern)
  const m = pattern.length
  const n = text.length
  if (m === 0 || m > n) {
    yield t.frame(
      7,
      m === 0 ? "Empty pattern" : "Pattern longer than text — no match",
      0
    )
    return
  }
  let h = 1
  for (let k = 0; k < m - 1; k++) h = (h * RK_BASE) % RK_MOD
  let ph = 0
  let wh = 0
  for (let k = 0; k < m; k++) {
    ph = (RK_BASE * ph + pattern.charCodeAt(k)) % RK_MOD
    wh = (RK_BASE * wh + text.charCodeAt(k)) % RK_MOD
  }
  t.patternHash = ph
  t.windowHash = wh
  yield t.frame(
    1,
    `hash(pattern) = ${ph}, hash(first window) = ${wh} (mod ${RK_MOD})`,
    0
  )
  for (let s = 0; s <= n - m; s++) {
    t.windowHash = wh
    if (ph === wh) {
      yield t.frame(3, `Hashes equal (${wh}) — verify characters`, s)
      let k = 0
      while (k < m) {
        t.comparisons++
        const ok = text[s + k] === pattern[k]
        yield t.frame(
          4,
          ok
            ? `'${text[s + k]}' = '${pattern[k]}'`
            : `'${text[s + k]}' ≠ '${pattern[k]}'`,
          s,
          k,
          ok ? "match" : "mismatch"
        )
        if (!ok) break
        k++
      }
      if (k === m) {
        t.found.push(s)
        yield t.frame(5, `Match at index ${s}!`, s, m - 1, "match")
      } else {
        t.spurious++
        yield t.frame(
          5,
          `Spurious hit — same hash, different text (${t.spurious} so far)`,
          s
        )
      }
    } else {
      yield t.frame(
        2,
        `Window hash ${wh} ≠ ${ph} — skip without comparing characters`,
        s
      )
    }
    if (s < n - m) {
      wh =
        (RK_BASE * (wh - text.charCodeAt(s) * h) + text.charCodeAt(s + m)) %
        RK_MOD
      if (wh < 0) wh += RK_MOD
      t.windowHash = wh
      yield t.frame(
        6,
        `Roll: drop '${text[s]}', add '${text[s + m]}' → ${wh}`,
        s + 1
      )
    }
  }
  yield t.frame(
    7,
    t.found.length
      ? `Done: match(es) at [${t.found.join(", ")}], ${
          t.comparisons
        } char comparisons, ${t.spurious} spurious hit(s)`
      : `Done: no match, ${t.comparisons} char comparisons, ${t.spurious} spurious hit(s)`,
    n - m
  )
}

export const KMP_PSEUDOCODE: PseudocodeLine[] = [
  L("kmp(text, pattern):"),
  L("lps[0] = 0; build failure table:", 1),
  L("if p[i] == p[len]: lps[i] = ++len", 2),
  L("else if len > 0: len = lps[len-1] else lps[i] = 0", 2),
  L("i = j = 0", 1),
  L("if text[i] == p[j]: i++, j++", 2),
  L("if j == m: report i - m; j = lps[j-1]", 3),
  L("else (mismatch):", 2),
  L("if j > 0: j = lps[j-1] else i++", 3),
  L("return matches", 1),
]

export const RK_PSEUDOCODE: PseudocodeLine[] = [
  L("rabinKarp(text, pattern):"),
  L("ph = hash(pattern); wh = hash(text[0..m-1])", 1),
  L("for s in 0..n-m: if wh != ph: skip", 1),
  L("if wh == ph:", 2),
  L("compare characters one by one", 3),
  L("all equal ⇒ match, else spurious hit", 3),
  L("wh = roll(wh, text[s], text[s+m])", 2),
  L("return matches", 1),
]
