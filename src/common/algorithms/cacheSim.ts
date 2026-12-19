import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type CacheMapping = "direct" | "twoway" | "full"

export type CacheLine = {
  valid: boolean
  tag: number | null
  lastUsed: number
}

export type CacheState = {
  mapping: CacheMapping
  lines: CacheLine[]
  sets: number
  ways: number
  address?: number
  tag?: number
  index?: number
  hit?: boolean
  hits: number
  misses: number
  highlight?: number
  trace: number[]
  step: number
}

export const CACHE_PSEUDOCODE: PseudocodeLine[] = [
  L("access(addr):"),
  L("index = set of addr; tag = remaining high bits", 1),
  L("if some way in the set holds tag: HIT; touch LRU", 1),
  L("else MISS: fill an empty way, or evict the LRU line", 1),
]

export const CACHE_TRACES: Record<
  string,
  { label: string; addrs: number[] }
> = {
  conflict: {
    label: "Conflict misses: 0, 8, 0, 8, 16",
    addrs: [0, 8, 0, 8, 16, 0],
  },
  mixed: {
    label: "Mixed: 0, 1, 2, 0, 1, 8, 0, 8",
    addrs: [0, 1, 2, 0, 1, 8, 0, 8],
  },
  loop: {
    label: "Tight loop: 0, 1, 2, 3, 0, 1, 2, 3",
    addrs: [0, 1, 2, 3, 0, 1, 2, 3],
  },
}

const LINES = 8

function geometry(mapping: CacheMapping): { sets: number; ways: number } {
  if (mapping === "direct") return { sets: 8, ways: 1 }
  if (mapping === "twoway") return { sets: 4, ways: 2 }
  return { sets: 1, ways: 8 }
}

export function* simulateCache(
  mapping: CacheMapping,
  trace: number[]
): FrameGenerator<CacheState> {
  const { sets, ways } = geometry(mapping)
  const lines: CacheLine[] = Array.from({ length: LINES }, () => ({
    valid: false,
    tag: null,
    lastUsed: 0,
  }))
  let hits = 0
  let misses = 0
  let clock = 0

  const snap = (extra: Partial<CacheState> = {}): CacheState => ({
    mapping,
    lines: lines.map((l) => ({ ...l })),
    sets,
    ways,
    hits,
    misses,
    trace,
    step: extra.step ?? 0,
    address: extra.address,
    tag: extra.tag,
    index: extra.index,
    hit: extra.hit,
    highlight: extra.highlight,
  })

  yield {
    line: 0,
    note: `${mapping} cache with ${LINES} lines (${sets} set${
      sets === 1 ? "" : "s"
    } × ${ways}-way)`,
    state: snap(),
  }

  for (let i = 0; i < trace.length; i++) {
    const address = trace[i]
    const index = mapping === "full" ? 0 : address % sets
    const tag = mapping === "full" ? address : Math.floor(address / sets)
    clock++
    const base = index * ways
    let hitWay = -1
    for (let w = 0; w < ways; w++) {
      const line = lines[base + w]
      if (line.valid && line.tag === tag) hitWay = w
    }
    yield {
      line: 1,
      note: `Address ${address} → tag ${tag}, set ${index}`,
      state: snap({
        step: i,
        address,
        tag,
        index,
        highlight: base,
      }),
    }

    if (hitWay >= 0) {
      hits++
      lines[base + hitWay].lastUsed = clock
      yield {
        line: 2,
        note: `HIT in set ${index}, way ${hitWay}`,
        state: snap({
          step: i,
          address,
          tag,
          index,
          hit: true,
          highlight: base + hitWay,
        }),
      }
      continue
    }

    misses++
    let victim = 0
    let empty = -1
    let lru = Infinity
    for (let w = 0; w < ways; w++) {
      const line = lines[base + w]
      if (!line.valid) {
        empty = w
        break
      }
      if (line.lastUsed < lru) {
        lru = line.lastUsed
        victim = w
      }
    }
    const way = empty >= 0 ? empty : victim
    const evicted = lines[base + way].valid ? lines[base + way].tag : null
    lines[base + way] = { valid: true, tag, lastUsed: clock }
    yield {
      line: 3,
      note:
        evicted === null
          ? `MISS — fill empty line ${base + way} with tag ${tag}`
          : `MISS — evict tag ${evicted} from line ${
              base + way
            }, store tag ${tag}`,
      state: snap({
        step: i,
        address,
        tag,
        index,
        hit: false,
        highlight: base + way,
      }),
    }
  }

  yield {
    line: 0,
    note: `Done. Hits ${hits}, misses ${misses}, hit rate ${(
      (hits / Math.max(1, hits + misses)) *
      100
    ).toFixed(0)}%`,
    state: snap({ step: trace.length }),
  }
}
