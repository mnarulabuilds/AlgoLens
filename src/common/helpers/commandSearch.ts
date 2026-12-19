export type Command = {
  id: string
  title: string
  /** Secondary text, e.g. category name. */
  hint?: string
  group: "Recent" | "Actions" | "Visualizers" | "Categories" | "Learning paths"
  /** Extra search terms. */
  keywords?: string
  route?: string
  action?: "toggle-theme" | "random"
}

/** Strip emoji / symbols so "Sorting 📊" matches "sorting". */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s/*+-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Scores a query against text. Higher is better; -1 means no match.
 * Prefers exact substrings and word-start matches over loose subsequences.
 */
export function scoreMatch(query: string, text: string): number {
  const q = normalise(query)
  const t = normalise(text)
  if (!q) return 0
  const idx = t.indexOf(q)
  if (idx === 0) return 1000 - t.length
  if (idx > 0) {
    const wordStart = t[idx - 1] === " " || t[idx - 1] === "/"
    return (wordStart ? 800 : 600) - idx - t.length / 10
  }
  // Subsequence match with a penalty for gaps.
  let ti = 0
  let gaps = 0
  let last = -1
  for (const ch of q) {
    if (ch === " ") continue
    const found = t.indexOf(ch, ti)
    if (found === -1) return -1
    if (last !== -1) gaps += found - last - 1
    last = found
    ti = found + 1
  }
  return Math.max(1, 300 - gaps * 5 - t.length / 10)
}

function compact(text: string): string {
  return normalise(text).replace(/\s+/g, "")
}

function initials(text: string): string {
  return normalise(text)
    .split(" ")
    .map((word) => word[0] ?? "")
    .join("")
}

function subsequenceGaps(query: string, text: string): number | null {
  const q = compact(query)
  const t = compact(text)
  let ti = 0
  let gaps = 0
  let last = -1
  for (const ch of q) {
    const found = t.indexOf(ch, ti)
    if (found === -1) return null
    if (last !== -1) gaps += found - last - 1
    last = found
    ti = found + 1
  }
  return gaps
}

/** Rank a palette query. Subsequence hits must be tight so "sort" does not match FFT. */
export function commandMatchScore(query: string, command: Command): number {
  const raw = query.trim()
  if (!raw) return 0
  const fields = [
    command.title,
    command.hint ?? "",
    command.keywords ?? "",
    `${command.hint ?? ""} ${command.title} ${command.keywords ?? ""}`,
  ]
  let best = -1
  const q = compact(raw)
  for (const field of fields) {
    if (!field) continue
    const substring = scoreMatch(raw, field)
    if (substring >= 600) best = Math.max(best, substring)
    if (compact(field).includes(q)) best = Math.max(best, 980)
    const init = initials(field)
    if (q.length >= 2 && (init === q || init.includes(q))) {
      best = Math.max(best, 920)
    }
    if (q.length >= 4) {
      const gaps = subsequenceGaps(raw, field)
      if (gaps !== null && gaps <= 2) {
        best = Math.max(best, 300 - gaps * 20)
      }
    }
  }
  return best
}

export function filterCommands(
  commands: Command[],
  query: string,
  limit = 40
): Command[] {
  if (!query.trim()) return commands.slice(0, limit)
  return commands
    .map((c) => ({
      c,
      s: commandMatchScore(query, c),
    }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.c)
}
