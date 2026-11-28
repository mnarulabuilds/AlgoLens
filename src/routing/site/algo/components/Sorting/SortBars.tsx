import React from "react"
import type { SortState } from "common/algorithms/sorting"

type SortBarsProps = {
  state: SortState | undefined
  maxValue?: number
  height?: number
  compact?: boolean
  label?: string
}

const SortBars = ({
  state,
  maxValue,
  height = 360,
  compact = false,
  label = "Array bars",
}: SortBarsProps) => {
  if (!state) return null
  const { array, compare, write, sorted, pivot, range } = state
  const max = maxValue ?? Math.max(1, ...array)
  const compareSet = new Set(compare)
  const writeSet = new Set(write)
  const sortedSet = new Set(sorted)
  const showValues = !compact && array.length <= 24

  return (
    <div
      className={`sort-bars ${compact ? "sort-bars-compact" : ""}`}
      style={{ height }}
      role="img"
      aria-label={`${label}: ${array.join(", ")}`}
    >
      {array.map((value, i) => {
        let cls = "sort-bar"
        if (writeSet.has(i)) cls += " is-write"
        else if (compareSet.has(i)) cls += " is-compare"
        else if (pivot === i) cls += " is-pivot"
        else if (sortedSet.has(i)) cls += " is-sorted"
        if (range && (i < range[0] || i > range[1]) && !sortedSet.has(i)) {
          cls += " is-dim"
        }
        return (
          <div
            key={i}
            className={cls}
            style={{ height: `${Math.max(2, (value / max) * 100)}%` }}
          >
            {showValues && <span className="sort-bar-value">{value}</span>}
          </div>
        )
      })}
    </div>
  )
}

export default SortBars

export const SortLegend = () => (
  <ul className="sort-legend" aria-label="Colour legend">
    <li>
      <span className="swatch is-compare" /> Comparing
    </li>
    <li>
      <span className="swatch is-write" /> Writing / swapping
    </li>
    <li>
      <span className="swatch is-pivot" /> Pivot / current min
    </li>
    <li>
      <span className="swatch is-sorted" /> In final position
    </li>
  </ul>
)
