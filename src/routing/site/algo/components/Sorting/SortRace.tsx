import React, { useMemo } from "react"
import {
  SORT_ALGORITHMS,
  SORT_ALGORITHM_BY_ID,
} from "common/algorithms/sorting"
import type { SortAlgorithmId, SortState } from "common/algorithms/sorting"
import {
  recordFrames,
  useFramePlayer,
  FramePlayerControls,
} from "common/player"
import type { Frame } from "common/player"
import SortBars from "./SortBars"

type SortRaceProps = {
  input: number[]
  selected: SortAlgorithmId[]
  onToggle: (id: SortAlgorithmId) => void
  onFinish?: () => void
}

const MAX_LANES = 6

const SortRace = ({ input, selected, onToggle, onFinish }: SortRaceProps) => {
  const lanes = useMemo(
    () =>
      selected.map((id) => ({
        id,
        frames: recordFrames(SORT_ALGORITHM_BY_ID[id].run(input)),
      })),
    [input, selected]
  )

  const ticks = useMemo<Frame<number>[]>(() => {
    const longest = lanes.reduce((m, l) => Math.max(m, l.frames.length), 0)
    return Array.from({ length: longest }, (_, i) => ({
      state: i,
      note: i === longest - 1 ? "Race finished" : `Tick ${i + 1} of ${longest}`,
    }))
  }, [lanes])

  const player = useFramePlayer(ticks, { initialSpeed: 70, onFinish })
  const tick = player.index

  const finishOrder = useMemo(
    () =>
      [...lanes]
        .sort((a, b) => a.frames.length - b.frames.length)
        .map((l) => l.id),
    [lanes]
  )

  return (
    <div className="sort-race">
      <fieldset className="race-picks">
        <legend className="visually-hidden">Algorithms in the race</legend>
        {SORT_ALGORITHMS.map((a) => {
          const checked = selected.includes(a.id)
          const disabled =
            (!checked && selected.length >= MAX_LANES) ||
            (checked && selected.length <= 2)
          return (
            <label key={a.id} className="form-check form-check-inline mb-0">
              <input
                type="checkbox"
                className="form-check-input"
                checked={checked}
                disabled={disabled}
                onChange={() => onToggle(a.id)}
              />{" "}
              {a.name}
            </label>
          )
        })}
      </fieldset>

      <FramePlayerControls player={player as never} idPrefix="race" />

      <p className="text-center small text-muted mb-3">
        Every lane advances one recorded step (a comparison or a write) per
        tick, so finishing order reflects the work each algorithm does on this
        exact input.
      </p>

      <div className="race-lanes">
        {lanes.map((lane) => {
          const f: Frame<SortState> =
            lane.frames[Math.min(tick, lane.frames.length - 1)]
          const done = tick >= lane.frames.length - 1
          const rank = finishOrder.indexOf(lane.id) + 1
          return (
            <section
              key={lane.id}
              className={`race-lane ${done ? "is-done" : ""}`}
              aria-label={SORT_ALGORITHM_BY_ID[lane.id].name}
            >
              <div className="race-lane-head">
                <h3>{SORT_ALGORITHM_BY_ID[lane.id].name}</h3>
                {done && <span className="race-rank">#{rank}</span>}
              </div>
              <SortBars
                state={f.state}
                compact
                height={150}
                maxValue={Math.max(1, ...input)}
                label={SORT_ALGORITHM_BY_ID[lane.id].name}
              />
              <div className="race-lane-stats">
                <span>Comparisons: {f.state.comparisons}</span>
                <span>Writes: {f.state.writes}</span>
                <span>Steps: {lane.frames.length}</span>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export default SortRace
