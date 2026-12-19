import React, { ReactNode, useEffect, useState } from "react"
import PseudocodeViewer from "common/components/PseudocodeViewer"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"
import {
  useVisualizerParams,
  parseIntParam,
} from "common/hooks/useVisualizerParams"
import { useUser } from "common/context/UserContext"
import type { Frame } from "./frames"
import useFramePlayer from "./useFramePlayer"
import FramePlayerControls from "./FramePlayerControls"
import "./FrameVisualizer.module.scss"

const NO_DEFAULTS: Record<string, string> = {}

type FrameVisualizerProps<S> = {
  topicId: string
  frames: Frame<S>[]
  info: { name: string; summary: string; complexity?: string }
  pseudocode: PseudocodeLine[]
  /** Input controls rendered above the player. */
  inputs?: ReactNode
  /** Renders the main visual for the current frame. */
  render: (state: S, frame: Frame<S>) => ReactNode
  /** Extra panel under the info card (e.g. a legend). */
  aside?: (state: S | undefined) => ReactNode
  initialSpeed?: number
}

/**
 * Shared shell for frame-based visualizers: inputs, playback controls with
 * ?step= deep links, the main view, and an info + pseudocode sidebar.
 */
function FrameVisualizer<S>({
  topicId,
  frames,
  info,
  pseudocode,
  inputs,
  render,
  aside,
  initialSpeed = 45,
}: FrameVisualizerProps<S>) {
  const { markComplete } = useUser()
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const [initialStep] = useState(() => parseIntParam(params.step, 0, 0))
  const player = useFramePlayer(frames, {
    initialSpeed,
    initialIndex: initialStep,
    onFinish: () => markComplete(topicId),
  })

  useEffect(() => {
    if (player.isPlaying) return
    setParams({ step: player.index > 0 ? String(player.index) : null })
  }, [player.isPlaying, player.index, setParams])

  useEffect(() => {
    if (player.total > 1 && player.index > 0 && player.atEnd) {
      markComplete(topicId)
    }
  }, [player.total, player.index, player.atEnd, markComplete, topicId])

  const frame = player.frame
  return (
    <div className="frame-viz">
      {inputs && <div className="frame-viz-inputs">{inputs}</div>}
      <FramePlayerControls player={player as never} idPrefix="fv" />
      <div className="frame-viz-grid">
        <div className="frame-viz-main">
          {frame ? render(frame.state, frame) : null}
        </div>
        <aside>
          <div className="frame-viz-info">
            <strong>{info.name}</strong>
            <p className="mb-1 mt-1">{info.summary}</p>
            {info.complexity && (
              <p className="mb-0 frame-viz-complexity">
                <span>Complexity</span> <code>{info.complexity}</code>
              </p>
            )}
          </div>
          {aside?.(frame?.state)}
          <PseudocodeViewer
            pseudocode={pseudocode}
            title={info.name}
            highlightedLine={frame?.line ?? -1}
          />
        </aside>
      </div>
    </div>
  )
}

export default FrameVisualizer

/** Small labelled <select> used by many visualizers. */
export function PresetSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <div className="frame-viz-field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className="form-select form-select-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
