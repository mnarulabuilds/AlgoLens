/** Small deterministic PRNG (mulberry32) so shared links reproduce inputs. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 1_000_000_000)
}

export type ArrayPreset = "random" | "nearly-sorted" | "reversed" | "few-unique"

export const ARRAY_PRESETS: { id: ArrayPreset; label: string }[] = [
  { id: "random", label: "Random" },
  { id: "nearly-sorted", label: "Nearly sorted" },
  { id: "reversed", label: "Reversed" },
  { id: "few-unique", label: "Few unique" },
]

/** Values in [min, max]; deterministic for a given seed. */
export function generateArray(
  size: number,
  seed: number,
  preset: ArrayPreset = "random",
  min = 5,
  max = 95
): number[] {
  const rng = createRng(seed)
  const span = max - min + 1
  const rand = () => min + Math.floor(rng() * span)
  switch (preset) {
    case "nearly-sorted": {
      const arr = Array.from({ length: size }, rand).sort((a, b) => a - b)
      const swaps = Math.max(1, Math.floor(size / 10))
      for (let k = 0; k < swaps; k++) {
        const i = Math.floor(rng() * size)
        const j = Math.min(size - 1, i + 1 + Math.floor(rng() * 3))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
      return arr
    }
    case "reversed":
      return Array.from({ length: size }, rand).sort((a, b) => b - a)
    case "few-unique": {
      const pool = Array.from({ length: 4 }, rand)
      return Array.from({ length: size }, () => pool[Math.floor(rng() * 4)])
    }
    case "random":
    default:
      return Array.from({ length: size }, rand)
  }
}

/** Parses "5, 3 8;1" into numbers. Returns null if anything is invalid. */
export function parseNumberList(
  text: string,
  { min = 0, max = 999, maxLength = 100 } = {}
): number[] | null {
  const parts = text
    .split(/[\s,;]+/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (parts.length === 0 || parts.length > maxLength) return null
  const nums = parts.map(Number)
  if (nums.some((n) => !Number.isInteger(n) || n < min || n > max)) return null
  return nums
}
