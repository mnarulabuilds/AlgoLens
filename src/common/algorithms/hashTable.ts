import type { Frame, FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

export type CollisionStrategy = "chaining" | "linear"

export type HashTableState = {
  strategy: CollisionStrategy
  size: number
  /** Chaining: list per bucket. Probing: one key per slot (or null). */
  buckets: number[][]
  slots: (number | null)[]
  key?: number
  home?: number
  /** Slot currently being examined (probing). */
  probe?: number
  collisions: number
  probes: number
  inserted: number
}

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export function* hashInsert(
  keys: number[],
  size: number,
  strategy: CollisionStrategy
): FrameGenerator<HashTableState> {
  const buckets: number[][] = Array.from({ length: size }, () => [])
  const slots: (number | null)[] = new Array(size).fill(null)
  let collisions = 0
  let probes = 0
  let inserted = 0
  const f = (
    line: number,
    note: string,
    extra: Partial<HashTableState> = {}
  ): Frame<HashTableState> => ({
    line,
    note,
    state: {
      strategy,
      size,
      buckets: buckets.map((b) => [...b]),
      slots: [...slots],
      collisions,
      probes,
      inserted,
      ...extra,
    },
  })
  yield f(
    0,
    `Insert ${keys.length} keys into a table of ${size} using ${
      strategy === "chaining" ? "separate chaining" : "linear probing"
    }`
  )
  for (const key of keys) {
    const home = ((key % size) + size) % size
    yield f(1, `h(${key}) = ${key} mod ${size} = ${home}`, {
      key,
      home,
      probe: home,
    })
    if (strategy === "chaining") {
      if (buckets[home].length > 0) {
        collisions++
        yield f(
          2,
          `Bucket ${home} is occupied — collision, append to its chain`,
          { key, home }
        )
      }
      buckets[home].push(key)
      inserted++
      yield f(3, `Bucket ${home}: [${buckets[home].join(" → ")}]`, {
        key,
        home,
      })
    } else {
      let idx = home
      let steps = 0
      while (slots[idx] !== null && steps < size) {
        probes++
        if (steps === 0) collisions++
        yield f(4, `Slot ${idx} holds ${slots[idx]} — probe next slot`, {
          key,
          home,
          probe: idx,
        })
        idx = (idx + 1) % size
        steps++
      }
      if (steps >= size) {
        yield f(6, `Table is full — cannot insert ${key}`, { key, home })
        continue
      }
      probes++
      slots[idx] = key
      inserted++
      yield f(
        5,
        steps === 0
          ? `Slot ${idx} is free — place ${key}`
          : `Placed ${key} in slot ${idx} after ${steps} extra probe(s)`,
        { key, home, probe: idx }
      )
    }
  }
  const load = (inserted / size).toFixed(2)
  yield f(
    6,
    `Done: load factor ${load}, ${collisions} collision(s)${
      strategy === "linear" ? `, ${probes} probes` : ""
    }`
  )
}

export const HASH_PSEUDOCODE: PseudocodeLine[] = [
  L("insert(table, key):"),
  L("i = hash(key) mod m", 1),
  L("chaining: if bucket[i] not empty → collision", 1),
  L("append key to bucket[i]", 2),
  L("probing: while slot[i] occupied: i = (i + 1) mod m", 1),
  L("slot[i] = key", 2),
  L("report load factor α = n / m", 1),
]
