import React from "react"
import type { DPState } from "common/algorithms/dp"
import "./DPTable.module.scss"

type DPTableProps = {
  state: DPState | undefined
  caption?: string
}

const key = (r: number, c: number) => `${r},${c}`

const DPTable = ({ state, caption = "DP table" }: DPTableProps) => {
  if (!state) return null
  const { table, rowLabels, colLabels, current, deps, path } = state
  const depSet = new Set(deps.map(([r, c]) => key(r, c)))
  const pathSet = new Set(path.map(([r, c]) => key(r, c)))
  const cur = current ? key(current[0], current[1]) : ""

  return (
    <div className="dp-table-wrap">
      <table className="dp-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" aria-label="Row label" />
            {colLabels.map((label, c) => (
              <th key={c} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.map((row, r) => (
            <tr key={r}>
              <th scope="row">{rowLabels[r]}</th>
              {row.map((value, c) => {
                const k = key(r, c)
                let cls = "dp-cell"
                if (value === null) cls += " is-empty"
                if (pathSet.has(k)) cls += " is-path"
                if (depSet.has(k)) cls += " is-dep"
                if (k === cur) cls += " is-current"
                return (
                  <td
                    key={c}
                    className={cls}
                    aria-current={k === cur ? "true" : undefined}
                  >
                    {value === null ? "" : value === -1 ? "∞" : value}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DPTable

export const DPLegend = () => (
  <ul className="dp-legend" aria-label="Colour legend">
    <li>
      <span className="swatch is-current" /> Computing
    </li>
    <li>
      <span className="swatch is-dep" /> Depends on
    </li>
    <li>
      <span className="swatch is-path" /> Solution path
    </li>
  </ul>
)
