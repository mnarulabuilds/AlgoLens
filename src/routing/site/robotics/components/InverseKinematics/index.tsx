import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  fkPoint,
  IK_PRESETS,
  IK_PSEUDOCODE,
  inverseKinematics,
} from "common/algorithms/inverseKinematics"
import type { IkSolution, IkState } from "common/algorithms/inverseKinematics"
import "./InverseKinematics.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof IK_PRESETS
const OX = 160
const OY = 170

const toScreen = (x: number, y: number) => ({ x: OX + x, y: OY - y })

const Arm = ({ sol, faded }: { sol: IkSolution; faded?: boolean }) => {
  const { joint, end } = fkPoint(sol)
  const o = toScreen(0, 0)
  const j = toScreen(joint.x, joint.y)
  const e = toScreen(end.x, end.y)
  return (
    <g>
      <polyline
        className={`ik-arm ${faded ? "is-alt" : ""}`}
        points={`${o.x},${o.y} ${j.x},${j.y} ${e.x},${e.y}`}
      />
      <circle className="ik-joint" cx={j.x} cy={j.y} r="5" />
    </g>
  )
}

const IkView = ({ s }: { s: IkState }) => {
  const t = toScreen(s.target.x, s.target.y)
  const o = toScreen(0, 0)
  return (
    <div className="ik-stage">
      <svg viewBox="0 0 320 280" role="img" aria-label="Inverse kinematics">
        <circle className="ik-ring" cx={o.x} cy={o.y} r={s.l1 + s.l2} />
        <circle
          className="ik-ring"
          cx={o.x}
          cy={o.y}
          r={Math.abs(s.l1 - s.l2)}
        />
        {s.solutions.map((sol) => (
          <Arm
            key={sol.elbow}
            sol={sol}
            faded={s.chosen ? s.chosen.elbow !== sol.elbow : true}
          />
        ))}
        <circle className="ik-target" cx={t.x} cy={t.y} r="6" />
        <circle cx={o.x} cy={o.y} r="4" fill="#162788" />
      </svg>
    </div>
  )
}

const InverseKinematicsPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in IK_PRESETS ? (params.preset as PresetKey) : "reach"
  const frames = useMemo(() => {
    const p = IK_PRESETS[key]
    return recordFrames(inverseKinematics(p.x, p.y))
  }, [key])
  return (
    <FrameVisualizer
      topicId="robotics/InverseKinematics"
      frames={frames}
      pseudocode={IK_PSEUDOCODE}
      info={{
        name: "2-Link Inverse Kinematics",
        summary:
          "Inverse kinematics asks which joint angles place the end-effector on a target. A planar 2-link arm usually has two answers: elbow-up and elbow-down.",
        complexity: "O(1) closed form for a 2-link planar arm",
      }}
      inputs={
        <PresetSelect
          id="ik-preset"
          label="Target"
          value={key}
          options={(Object.keys(IK_PRESETS) as PresetKey[]).map((k) => ({
            value: k,
            label: IK_PRESETS[k].label,
          }))}
          onChange={(v) => setParams({ preset: v, step: null })}
        />
      }
      render={(s) => (
        <>
          <IkView s={s} />
          <div className="viz-panel">
            <h3>Solution</h3>
            <div className="viz-chips">
              {s.dist !== undefined && (
                <span className="viz-chip">d = {s.dist.toFixed(1)}</span>
              )}
              <span className="viz-chip">
                {s.reachable ? "Reachable" : "Unreachable"}
              </span>
              {s.solutions.map((sol) => (
                <span className="viz-chip" key={sol.elbow}>
                  {sol.elbow}: θ₁={Math.round((sol.t1 * 180) / Math.PI)}°, θ₂=
                  {Math.round((sol.t2 * 180) / Math.PI)}°
                </span>
              ))}
            </div>
          </div>
          {s.stage === "done" && (
            <p
              className={`viz-result ${s.reachable ? "" : "is-bad"}`}
              role="status"
            >
              {s.reachable
                ? "Two elbow configurations reach the target"
                : "Target is outside the workspace"}
            </p>
          )}
        </>
      )}
    />
  )
}

export default InverseKinematicsPage
