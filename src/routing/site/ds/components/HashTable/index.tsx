import React, { useEffect, useMemo, useState } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import {
  useVisualizerParams,
  parseIntParam,
} from "common/hooks/useVisualizerParams"
import { hashInsert, HASH_PSEUDOCODE } from "common/algorithms/hashTable"
import type {
  CollisionStrategy,
  HashTableState,
} from "common/algorithms/hashTable"
import { parseNumberList } from "common/helpers/random"
import "./HashTable.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
const DEFAULT_KEYS = "15, 25, 35, 7, 12, 22, 3, 45"

const Table = ({ s }: { s: HashTableState }) => (
  <div className="ht-table" role="table" aria-label="Hash table">
    {Array.from({ length: s.size }, (_, i) => {
      const isHome = s.home === i
      const isProbe = s.probe === i
      return (
        <div
          key={i}
          role="row"
          className={`ht-row ${isProbe ? "is-probe" : ""} ${
            isHome ? "is-home" : ""
          }`}
        >
          <span role="rowheader" className="ht-index">
            {i}
          </span>
          <span role="cell" className="ht-cells">
            {s.strategy === "chaining" ? (
              s.buckets[i].length === 0 ? (
                <span className="ht-empty">∅</span>
              ) : (
                s.buckets[i].map((k, j) => (
                  <React.Fragment key={j}>
                    {j > 0 && <span className="ht-arrow">→</span>}
                    <span
                      className={`ht-key ${
                        k === s.key && j === s.buckets[i].length - 1 && isHome
                          ? "is-new"
                          : ""
                      }`}
                    >
                      {k}
                    </span>
                  </React.Fragment>
                ))
              )
            ) : s.slots[i] === null ? (
              <span className="ht-empty">∅</span>
            ) : (
              <span
                className={`ht-key ${
                  s.slots[i] === s.key && isProbe ? "is-new" : ""
                }`}
              >
                {s.slots[i]}
              </span>
            )}
          </span>
        </div>
      )
    })}
  </div>
)

const HashTablePage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const strategy: CollisionStrategy =
    params.mode === "linear" ? "linear" : "chaining"
  const size = parseIntParam(params.m, 10, 5, 16)
  const keysText = params.keys ?? DEFAULT_KEYS
  const keys = useMemo(
    () =>
      parseNumberList(keysText, { min: 0, max: 999, maxLength: 16 }) ??
      parseNumberList(DEFAULT_KEYS)!,
    [keysText]
  )
  const [draft, setDraft] = useState(keysText)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => setDraft(keysText), [keysText])
  const frames = useMemo(() => recordFrames(hashInsert(keys, size, strategy)), [
    keys,
    size,
    strategy,
  ])

  return (
    <FrameVisualizer
      topicId="ds/HashTable"
      frames={frames}
      pseudocode={HASH_PSEUDOCODE}
      info={{
        name: "Hash Table",
        summary:
          "A hash function maps keys to buckets. Collisions are handled either by chaining (a list per bucket) or open addressing such as linear probing (try the next slot).",
        complexity:
          "O(1) average, O(n) worst case; performance degrades as load factor α grows",
      }}
      inputs={
        <>
          <PresetSelect
            id="ht-mode"
            label="Collision strategy"
            value={strategy}
            options={[
              { value: "chaining", label: "Separate chaining" },
              { value: "linear", label: "Linear probing" },
            ]}
            onChange={(v) =>
              setParams({ mode: v === "chaining" ? null : v, step: null })
            }
          />
          <PresetSelect
            id="ht-size"
            label="Table size m"
            value={String(size)}
            options={[5, 7, 8, 10, 11, 13, 16].map((n) => ({
              value: String(n),
              label: String(n),
            }))}
            onChange={(v) => setParams({ m: v, step: null })}
          />
          <form
            className="d-flex gap-2 align-items-end"
            onSubmit={(e) => {
              e.preventDefault()
              const parsed = parseNumberList(draft, {
                min: 0,
                max: 999,
                maxLength: 16,
              })
              if (!parsed)
                return setError("Up to 16 whole numbers from 0 to 999.")
              setError(null)
              setParams({ keys: parsed.join(", "), step: null })
            }}
          >
            <div className="frame-viz-field" style={{ minWidth: 260 }}>
              <label htmlFor="ht-keys">Keys to insert</label>
              <input
                id="ht-keys"
                className={`form-control form-control-sm ${
                  error ? "is-invalid" : ""
                }`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              {error && <div className="invalid-feedback">{error}</div>}
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Insert
            </button>
          </form>
        </>
      }
      render={(s) => (
        <>
          <Table s={s} />
          <div className="viz-panel">
            <h3>Stats</h3>
            <div className="viz-chips">
              <span className="viz-chip">
                Load factor α = {(s.inserted / s.size).toFixed(2)}
              </span>
              <span className="viz-chip">Collisions: {s.collisions}</span>
              {s.strategy === "linear" && (
                <span className="viz-chip">Probes: {s.probes}</span>
              )}
              {s.key !== undefined && (
                <span className="viz-chip">
                  Inserting {s.key} → home {s.home}
                </span>
              )}
            </div>
          </div>
        </>
      )}
    />
  )
}

export default HashTablePage
