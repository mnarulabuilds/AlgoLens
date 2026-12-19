import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import {
  CACHE_PSEUDOCODE,
  CACHE_TRACES,
  simulateCache,
} from "common/algorithms/cacheSim"
import type { CacheMapping, CacheState } from "common/algorithms/cacheSim"
import "./CacheSimulator.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type TraceKey = keyof typeof CACHE_TRACES

const CacheView = ({ s }: { s: CacheState }) => (
  <div className="cache-grid" role="table" aria-label="Cache lines">
    {s.lines.map((line, i) => {
      const set = Math.floor(i / s.ways)
      const way = i % s.ways
      const hot = s.highlight === i
      return (
        <div
          key={i}
          role="row"
          className={`cache-line ${hot ? "is-hot" : ""} ${
            hot && s.hit === true ? "is-hit" : ""
          } ${hot && s.hit === false ? "is-miss" : ""}`}
        >
          <span>#{i}</span>
          <span>
            set {set} / way {way}
          </span>
          <span>{line.valid ? `tag ${line.tag}` : "invalid"}</span>
          <span>LRU {line.valid ? line.lastUsed : "—"}</span>
        </div>
      )
    })}
  </div>
)

const CacheSimulatorPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const mapping: CacheMapping =
    params.map === "twoway" || params.map === "full" ? params.map : "direct"
  const traceKey: TraceKey =
    (params.trace ?? "") in CACHE_TRACES ? (params.trace as TraceKey) : "mixed"
  const frames = useMemo(
    () => recordFrames(simulateCache(mapping, CACHE_TRACES[traceKey].addrs)),
    [mapping, traceKey]
  )
  return (
    <FrameVisualizer
      topicId="architecture/CacheSimulator"
      frames={frames}
      pseudocode={CACHE_PSEUDOCODE}
      info={{
        name: "Cache Simulator",
        summary:
          "Addresses split into tag and set index. Direct-mapped caches have one line per set; set-associative and fully associative caches search several ways and evict with LRU.",
        complexity: "O(ways) lookup per access",
      }}
      inputs={
        <>
          <PresetSelect
            id="cache-map"
            label="Mapping"
            value={mapping}
            options={[
              { value: "direct", label: "Direct-mapped" },
              { value: "twoway", label: "2-way set associative" },
              { value: "full", label: "Fully associative" },
            ]}
            onChange={(v) =>
              setParams({ map: v === "direct" ? null : v, step: null })
            }
          />
          <PresetSelect
            id="cache-trace"
            label="Address trace"
            value={traceKey}
            options={(Object.keys(CACHE_TRACES) as TraceKey[]).map((k) => ({
              value: k,
              label: CACHE_TRACES[k].label,
            }))}
            onChange={(v) => setParams({ trace: v, step: null })}
          />
        </>
      }
      render={(s) => (
        <>
          <CacheView s={s} />
          <div className="viz-panel">
            <h3>Access</h3>
            <div className="viz-chips">
              {s.address !== undefined && (
                <span className="viz-chip">addr {s.address}</span>
              )}
              {s.tag !== undefined && (
                <span className="viz-chip">tag {s.tag}</span>
              )}
              {s.index !== undefined && (
                <span className="viz-chip">set {s.index}</span>
              )}
              <span className="viz-chip">hits {s.hits}</span>
              <span className="viz-chip">misses {s.misses}</span>
            </div>
          </div>
        </>
      )}
    />
  )
}

export default CacheSimulatorPage
