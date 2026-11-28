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

export function filterCommands(
  commands: Command[],
  query: string,
  limit = 40
): Command[] {
  if (!query.trim()) return commands.slice(0, limit)
  return commands
    .map((c) => ({
      c,
      s: Math.max(
        scoreMatch(query, c.title),
        scoreMatch(query, `${c.hint ?? ""} ${c.title} ${c.keywords ?? ""}`) - 50
      ),
    }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.c)
}
