import React, { useMemo, useState } from "react"
import { Line } from "react-chartjs-2"
import "chart.js/auto"
import { SORT_ALGORITHMS, measureSort } from "common/algorithms/sorting"
import type { SortAlgorithmId } from "common/algorithms/sorting"
import { generateArray } from "common/helpers/random"
import type { ArrayPreset } from "common/helpers/random"

const SIZES = [8, 16, 32, 64, 128, 256]
const COLORS: Record<SortAlgorithmId, string> = {
  bubble: "#ef4444",
  selection: "#f97316",
  insertion: "#eab308",
  shell: "#84cc16",
  merge: "#10b981",
  quick: "#06b6d4",
  heap: "#6366f1",
  counting: "#a855f7",
  radix: "#ec4899",
}

type ComplexityPanelProps = {
  preset: ArrayPreset
  seed: number
}

/** Least-squares constant c minimising Σ(m - c·g)². */
export function fitConstant(measured: number[], growth: number[]): number {
  let num = 0
  let den = 0
  for (let i = 0; i < measured.length; i++) {
    num += measured[i] * growth[i]
    den += growth[i] * growth[i]
  }
  return den === 0 ? 0 : num / den
}

const ComplexityPanel = ({ preset, seed }: ComplexityPanelProps) => {
  const [selected, setSelected] = useState<SortAlgorithmId[]>([
    "bubble",
    "insertion",
    "merge",
    "quick",
    "heap",
  ])
  const [logScale, setLogScale] = useState(false)
  const [showFit, setShowFit] = useState(true)

  const results = useMemo(() => {
    const inputs = SIZES.map((n, i) => generateArray(n, seed + i, preset))
    return SORT_ALGORITHMS.map((algo) => {
      const ops = inputs.map((arr) => {
        const m = measureSort(algo.id, arr)
        return m.comparisons + m.writes
      })
      const growth = SIZES.map(algo.growth)
      const c = fitConstant(ops, growth)
      return { algo, ops, fit: growth.map((g) => g * c) }
    })
  }, [preset, seed])

  const data = useMemo(() => {
    const visible = results.filter((r) => selected.includes(r.algo.id))
    return {
      labels: SIZES.map(String),
      datasets: visible.flatMap((r) => {
        const color = COLORS[r.algo.id]
        const measured = {
          label: `${r.algo.name} (measured)`,
          data: r.ops,
          borderColor: color,
          backgroundColor: color,
          tension: 0.2,
        }
        if (!showFit) return [measured]
        return [
          measured,
          {
            label: `${r.algo.name} fit ${r.algo.average}`,
            data: r.fit,
            borderColor: color,
            backgroundColor: color,
            borderDash: [6, 4],
            pointRadius: 0,
            borderWidth: 1,
          },
        ]
      }),
    }
  }, [results, selected, showFit])

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: false as const,
      plugins: { legend: { position: "bottom" as const } },
      scales: {
        x: { title: { display: true, text: "Input size n" } },
        y: {
          type: logScale ? ("logarithmic" as const) : ("linear" as const),
          title: { display: true, text: "Operations (comparisons + writes)" },
        },
      },
    }),
    [logScale]
  )

  const toggle = (id: SortAlgorithmId) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )

  return (
    <div className="complexity-panel">
      <fieldset className="race-picks">
        <legend className="visually-hidden">Algorithms to plot</legend>
        {SORT_ALGORITHMS.map((a) => (
          <label key={a.id} className="form-check form-check-inline mb-0">
            <input
              type="checkbox"
              className="form-check-input"
              checked={selected.includes(a.id)}
              onChange={() => toggle(a.id)}
            />{" "}
            {a.name}
          </label>
        ))}
      </fieldset>
      <div className="d-flex gap-3 justify-content-center mb-2 flex-wrap">
        <label className="form-check form-switch mb-0">
          <input
            type="checkbox"
            className="form-check-input"
            checked={logScale}
            onChange={(e) => setLogScale(e.target.checked)}
          />{" "}
          Log scale
        </label>
        <label className="form-check form-switch mb-0">
          <input
            type="checkbox"
            className="form-check-input"
            checked={showFit}
            onChange={(e) => setShowFit(e.target.checked)}
          />{" "}
          Show fitted Big-O curve
        </label>
      </div>
      <div className="chart-wrap">
        <Line
          data={data}
          options={options}
          aria-label="Measured operation counts by input size"
          role="img"
        />
      </div>
      <p className="small text-muted mt-2 mb-0">
        Measured on “{preset.replace("-", " ")}” inputs. Dashed lines are the
        theoretical growth rate scaled to best fit the measurements — try the
        reversed or nearly-sorted presets to see best and worst cases.
      </p>
      <table className="complexity-table">
        <thead>
          <tr>
            <th>Algorithm</th>
            <th>Best</th>
            <th>Average</th>
            <th>Worst</th>
            <th>Space</th>
            <th>Stable</th>
            <th>Ops @ n=256</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.algo.id}>
              <td>{r.algo.name}</td>
              <td>{r.algo.best}</td>
              <td>{r.algo.average}</td>
              <td>{r.algo.worst}</td>
              <td>{r.algo.space}</td>
              <td>{r.algo.stable ? "Yes" : "No"}</td>
              <td>{r.ops[r.ops.length - 1].toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ComplexityPanel
