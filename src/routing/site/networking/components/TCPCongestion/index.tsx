import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  TCP_PRESETS,
  TCP_PSEUDOCODE,
  tcpCongestion,
} from "common/algorithms/tcpCongestion"
import type { TcpState } from "common/algorithms/tcpCongestion"
import "./TCPCongestion.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof TCP_PRESETS

const Chart = ({ s }: { s: TcpState }) => {
  const maxR = Math.max(1, ...s.history.map((h) => h.rtt))
  const maxC = Math.max(8, ...s.history.map((h) => h.cwnd), s.ssthresh)
  const x = (rtt: number) => 30 + (rtt / maxR) * 400
  const y = (cwnd: number) => 170 - (cwnd / maxC) * 140
  const pts = s.history.map((h) => `${x(h.rtt)},${y(h.cwnd)}`).join(" ")
  return (
    <svg
      className="tcp-chart"
      viewBox="0 0 460 190"
      role="img"
      aria-label="cwnd"
    >
      <line className="tcp-axis" x1="30" y1="170" x2="440" y2="170" />
      <line className="tcp-axis" x1="30" y1="20" x2="30" y2="170" />
      <polyline className="tcp-line" points={pts} />
      {s.history.map((h) => (
        <circle
          key={h.rtt}
          className={`tcp-dot ${
            h.phase === "timeout" || h.phase === "fast-retransmit"
              ? "is-loss"
              : ""
          }`}
          cx={x(h.rtt)}
          cy={y(h.cwnd)}
          r="4"
        />
      ))}
    </svg>
  )
}

const TCPCongestionPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in TCP_PRESETS
      ? (params.preset as PresetKey)
      : "renoTriple"
  const frames = useMemo(() => {
    const p = TCP_PRESETS[key]
    return recordFrames(tcpCongestion(p.flavor, p.events))
  }, [key])
  return (
    <FrameVisualizer
      topicId="networking/TCPCongestion"
      frames={frames}
      pseudocode={TCP_PSEUDOCODE}
      info={{
        name: "TCP Congestion Control",
        summary:
          "TCP grows the congestion window quickly in slow start, then linearly in congestion avoidance. Loss shrinks ssthresh; Tahoe restarts from 1, while Reno keeps a larger window after triple duplicate ACKs.",
        complexity: "Window updates are O(1) per ACK or loss event",
      }}
      inputs={
        <PresetSelect
          id="tcp-preset"
          label="Scenario"
          value={key}
          options={(Object.keys(TCP_PRESETS) as PresetKey[]).map((k) => ({
            value: k,
            label: TCP_PRESETS[k].label,
          }))}
          onChange={(v) => setParams({ preset: v, step: null })}
        />
      }
      render={(s) => (
        <>
          <Chart s={s} />
          <div className="viz-panel">
            <h3>Window</h3>
            <div className="viz-chips">
              <span className="viz-chip">{s.flavor}</span>
              <span className="viz-chip">RTT {s.rtt}</span>
              <span className="viz-chip">cwnd {s.cwnd}</span>
              <span className="viz-chip">ssthresh {s.ssthresh}</span>
              <span className="viz-chip">{s.phase}</span>
            </div>
          </div>
        </>
      )}
    />
  )
}

export default TCPCongestionPage
