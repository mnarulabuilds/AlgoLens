import React, { ReactNode, useEffect } from "react"
import {
  FaPlay,
  FaPause,
  FaStepBackward,
  FaStepForward,
  FaFastBackward,
  FaFastForward,
} from "react-icons/fa"
import type { FramePlayer } from "./useFramePlayer"
import "./FramePlayer.module.scss"

type FramePlayerControlsProps = {
  player: FramePlayer<unknown>
  /** Extra controls rendered before the transport buttons. */
  leftActions?: ReactNode
  rightActions?: ReactNode
  /** Enable global keyboard shortcuts (Space, ←, →, Home, End). */
  keyboard?: boolean
  /** Prefix for element ids, so several players can share a page. */
  idPrefix?: string
  showNarration?: boolean
}

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el || !el.tagName) return false
  return (
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT" ||
    el.isContentEditable
  )
}

const FramePlayerControls = ({
  player,
  leftActions,
  rightActions,
  keyboard = true,
  idPrefix = "player",
  showNarration = true,
}: FramePlayerControlsProps) => {
  const {
    index,
    total,
    isPlaying,
    atStart,
    atEnd,
    speed,
    setSpeed,
    toggle,
    stepBack,
    stepForward,
    seek,
    frame,
  } = player

  useEffect(() => {
    if (!keyboard) return
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) {
        return
      }
      switch (e.key) {
        case " ":
          e.preventDefault()
          toggle()
          break
        case "ArrowRight":
          e.preventDefault()
          stepForward()
          break
        case "ArrowLeft":
          e.preventDefault()
          stepBack()
          break
        case "Home":
          e.preventDefault()
          seek(0)
          break
        case "End":
          e.preventDefault()
          seek(total - 1)
          break
        default:
          break
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [keyboard, toggle, stepForward, stepBack, seek, total])

  const disabled = total === 0
  const scrubId = `${idPrefix}-scrubber`
  const speedId = `${idPrefix}-speed`

  return (
    <div className="frame-player card p-3 shadow-sm mb-3">
      <div className="frame-player-row">
        {leftActions && <div className="frame-player-group">{leftActions}</div>}

        <div
          className="frame-player-group frame-player-transport"
          role="group"
          aria-label="Playback controls"
        >
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => seek(0)}
            disabled={disabled || atStart}
            aria-label="First step"
            title="First step (Home)"
          >
            <FaFastBackward />
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={stepBack}
            disabled={disabled || atStart}
            aria-label="Previous step"
            title="Previous step (←)"
          >
            <FaStepBackward />
          </button>
          <button
            type="button"
            className="btn btn-primary frame-player-play"
            onClick={toggle}
            disabled={disabled}
            aria-label={isPlaying ? "Pause" : atEnd ? "Replay" : "Play"}
            title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          >
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={stepForward}
            disabled={disabled || atEnd || Boolean(player.pendingQuiz)}
            aria-label="Next step"
            title="Next step (→)"
          >
            <FaStepForward />
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => seek(total - 1)}
            disabled={disabled || atEnd}
            aria-label="Last step"
            title="Last step (End)"
          >
            <FaFastForward />
          </button>
        </div>

        <div className="frame-player-group frame-player-speed">
          <label className="small fw-bold d-block" htmlFor={speedId}>
            Speed: {speed}
          </label>
          <input
            id={speedId}
            type="range"
            className="form-range"
            min={1}
            max={100}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </div>

        {rightActions && (
          <div className="frame-player-group">{rightActions}</div>
        )}
      </div>

      <div className="frame-player-scrub">
        <label className="visually-hidden" htmlFor={scrubId}>
          Timeline
        </label>
        <input
          id={scrubId}
          type="range"
          className="form-range"
          min={0}
          max={Math.max(total - 1, 0)}
          value={index}
          disabled={disabled}
          onChange={(e) => seek(Number(e.target.value))}
          aria-valuetext={`Step ${index + 1} of ${total}`}
        />
        <span className="frame-player-counter" aria-hidden="true">
          {total === 0 ? "0 / 0" : `${index + 1} / ${total}`}
        </span>
      </div>

      {showNarration && (
        <p
          className="frame-player-note mb-0"
          aria-live={isPlaying ? "off" : "polite"}
        >
          {frame?.note ?? " "}
        </p>
      )}

      {keyboard && (
        <p className="frame-player-hints mb-0">
          <kbd>Space</kbd> play/pause · <kbd>←</kbd>/<kbd>→</kbd> step ·{" "}
          <kbd>Home</kbd>/<kbd>End</kbd> jump
        </p>
      )}
    </div>
  )
}

export default FramePlayerControls
