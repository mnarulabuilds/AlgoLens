import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  detectDeadlock,
  DEADLOCK_PRESETS,
  DEADLOCK_PSEUDOCODE,
} from "common/algorithms/deadlock"
import type { DeadlockState } from "common/algorithms/deadlock"
import "./DeadlockDetection.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof DEADLOCK_PRESETS

const Matrix = ({
  title,
  rows,
  s,
}: {
  title: string
  rows: number[][]
  s: DeadlockState
}) => (
  <table className="dl-matrix">
    <caption>{title}</caption>
    <thead>
      <tr>
        <th scope="col" aria-label="Process" />
        {s.resources.map((r) => (
          <th key={r} scope="col">
            {r}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row, i) => (
        <tr
          key={i}
          className={`${
            s.checking === i ? (s.fits ? "is-fits" : "is-blocked") : ""
          } ${s.finish[i] ? "is-finished" : ""} ${
            s.deadlocked?.includes(`P${i}`) ? "is-deadlocked" : ""
          }`}
        >
          <th scope="row">P{i}</th>
          {row.map((v, k) => (
            <td key={k}>{v}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
)

const DeadlockDetectionPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in DEADLOCK_PRESETS
      ? (params.preset as PresetKey)
      : "deadlock"
  const frames = useMemo(() => {
    const p = DEADLOCK_PRESETS[key]
    return recordFrames(
      detectDeadlock(
        [...p.available],
        p.allocation.map((r) => [...r]),
        p.request.map((r) => [...r])
      )
    )
  }, [key])

  return (
    <FrameVisualizer
      topicId="os/DeadlockDetection"
      frames={frames}
      pseudocode={DEADLOCK_PSEUDOCODE}
      info={{
        name: "Deadlock Detection",
        summary:
          "Simulates handing out free resources: any process whose outstanding request fits can finish and release what it holds. Processes that can never finish are deadlocked.",
        complexity: "O(m · n²) for n processes and m resource types",
      }}
      inputs={
        <PresetSelect
          id="dl-preset"
          label="Scenario"
          value={key}
          options={(Object.keys(DEADLOCK_PRESETS) as PresetKey[]).map((k) => ({
            value: k,
            label: DEADLOCK_PRESETS[k].label,
          }))}
          onChange={(v) => setParams({ preset: v, step: null })}
        />
      }
      render={(s) => (
        <>
          <div className="dl-work viz-panel">
            <h3>Work (free resources)</h3>
            <div className="viz-chips">
              {s.resources.map((r, k) => (
                <span className="viz-chip" key={r}>
                  {r}: {s.work[k]}
                </span>
              ))}
            </div>
          </div>
          <div className="dl-grid">
            <Matrix title="Allocation (held)" rows={s.allocation} s={s} />
            <Matrix title="Request (still needs)" rows={s.request} s={s} />
          </div>
          <div className="viz-panel">
            <h3>Finished order</h3>
            <div className="viz-chips">
              {s.order.length === 0 ? (
                <span className="text-muted small">none yet</span>
              ) : (
                s.order.map((p) => (
                  <span className="viz-chip" key={p}>
                    {p}
                  </span>
                ))
              )}
            </div>
          </div>
          {s.deadlocked && (
            <p
              className={`viz-result ${s.deadlocked.length ? "is-bad" : ""}`}
              role="status"
            >
              {s.deadlocked.length
                ? `Deadlocked: ${s.deadlocked.join(", ")}`
                : "No deadlock"}
            </p>
          )}
        </>
      )}
    />
  )
}

export default DeadlockDetectionPage
