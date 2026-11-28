import React from "react"
import type { StringMatchState } from "common/algorithms/strings"
import { RK_MOD } from "common/algorithms/strings"
import "./StringMatchView.module.scss"

const StringMatchView = ({ state }: { state: StringMatchState }) => {
  const { text, pattern, offset, j, result, found, lps, lpsI, lpsLen } = state
  const foundCells = new Set<number>()
  for (const f of found)
    for (let k = 0; k < pattern.length; k++) foundCells.add(f + k)
  const building = lpsI !== undefined

  return (
    <div>
      <div className="sm-strip" aria-label="Text and pattern alignment">
        <div className="sm-row sm-index" aria-hidden="true">
          {[...text].map((_, i) => (
            <span key={i} className="sm-cell">
              {i}
            </span>
          ))}
        </div>
        <div className="sm-row">
          {[...text].map((ch, i) => {
            let cls = "sm-cell sm-text"
            if (foundCells.has(i)) cls += " is-found"
            if (!building && j >= 0 && i === offset + j)
              cls += result === "mismatch" ? " is-mismatch" : " is-match"
            else if (!building && i >= offset && i < offset + pattern.length)
              cls += " is-window"
            return (
              <span key={i} className={cls}>
                {ch === " " ? "␣" : ch}
              </span>
            )
          })}
        </div>
        {!building && (
          <div className="sm-row">
            {Array.from({ length: offset }, (_, i) => (
              <span key={`pad-${i}`} className="sm-cell sm-pad" />
            ))}
            {[...pattern].map((ch, k) => {
              let cls = "sm-cell sm-pattern"
              if (k === j)
                cls += result === "mismatch" ? " is-mismatch" : " is-match"
              else if (j >= 0 && k < j) cls += " is-matched"
              return (
                <span key={k} className={cls}>
                  {ch === " " ? "␣" : ch}
                </span>
              )
            })}
          </div>
        )}
      </div>

      {lps && (
        <div className="viz-panel">
          <h3>Failure table (lps)</h3>
          <table className="sm-lps">
            <tbody>
              <tr>
                <th scope="row">pattern</th>
                {[...pattern].map((ch, k) => (
                  <td
                    key={k}
                    className={
                      building && k === lpsI
                        ? "is-current"
                        : building && lpsLen && k < lpsLen
                        ? "is-border"
                        : ""
                    }
                  >
                    {ch}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">lps</th>
                {lps.map((v, k) => (
                  <td
                    key={k}
                    className={building && k === lpsI ? "is-current" : ""}
                  >
                    {v ?? ""}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="small text-muted mb-0 mt-2">
            lps[i] = length of the longest proper prefix of pattern[0..i] that
            is also a suffix. On a mismatch, KMP slides the pattern by this much
            instead of restarting.
          </p>
        </div>
      )}

      {state.patternHash !== undefined && (
        <div className="viz-panel sm-hashes">
          <div>
            <span className="k">hash(pattern)</span>
            <span className="v">{state.patternHash}</span>
          </div>
          <div>
            <span className="k">hash(window)</span>
            <span
              className={`v ${
                state.windowHash === state.patternHash ? "is-equal" : ""
              }`}
            >
              {state.windowHash}
            </span>
          </div>
          <div>
            <span className="k">Spurious hits</span>
            <span className="v">{state.spurious ?? 0}</span>
          </div>
          <p className="small text-muted mb-0">
            Rolling hash with base 256, mod {RK_MOD}. Only windows with an equal
            hash are compared character by character.
          </p>
        </div>
      )}

      <div className="viz-panel">
        <h3>Stats</h3>
        <div className="viz-chips">
          <span className="viz-chip">
            Character comparisons: {state.comparisons}
          </span>
          <span className="viz-chip">
            Match positions: {found.length ? found.join(", ") : "none yet"}
          </span>
        </div>
      </div>
    </div>
  )
}

export default StringMatchView
