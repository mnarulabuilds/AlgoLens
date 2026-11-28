import React, { useEffect, useMemo, useState } from "react"
import { FrameVisualizer, recordFrames } from "common/player"
import {
  useVisualizerParams,
  parseIntParam,
} from "common/hooks/useVisualizerParams"
import {
  diffieHellman,
  isPrime,
  DH_PSEUDOCODE,
} from "common/algorithms/diffieHellman"
import type { DHState, DHValue } from "common/algorithms/diffieHellman"
import "./DiffieHellman.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
const FIELDS = [
  { key: "p", label: "Prime p", def: 23, min: 5, max: 997 },
  { key: "g", label: "Generator g", def: 5, min: 2, max: 996 },
  { key: "a", label: "Alice's secret a", def: 6, min: 2, max: 999 },
  { key: "b", label: "Bob's secret b", def: 15, min: 2, max: 999 },
] as const

const Lane = ({
  title,
  who,
  s,
  values,
}: {
  title: string
  who: DHState["actor"]
  s: DHState
  values: DHValue[]
}) => (
  <section
    className={`dh-lane dh-${who} ${
      s.actor === who || (s.actor === "both" && who !== "eve")
        ? "is-active"
        : ""
    }`}
    aria-label={title}
  >
    <h3>{title}</h3>
    {values.length === 0 ? (
      <p className="text-muted small mb-0">nothing yet</p>
    ) : (
      <dl>
        {values.map((v) => (
          <div key={v.label} className={`dh-val vis-${v.visibility}`}>
            <dt>{v.label}</dt>
            <dd>{v.value}</dd>
          </div>
        ))}
      </dl>
    )}
  </section>
)

const DiffieHellmanPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const vals = Object.fromEntries(
    FIELDS.map((f) => [
      f.key,
      parseIntParam(params[f.key], f.def, f.min, f.max),
    ])
  ) as Record<"p" | "g" | "a" | "b", number>
  const p = isPrime(vals.p) ? vals.p : 23
  const g = vals.g < p ? vals.g : 5
  const key = `${p},${g},${vals.a},${vals.b}`
  const frames = useMemo(() => {
    const [pp, gg, aa, bb] = key.split(",").map(Number)
    return recordFrames(diffieHellman(pp, gg, aa, bb))
  }, [key])
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  useEffect(
    () =>
      setDraft({
        p: String(p),
        g: String(g),
        a: String(vals.a),
        b: String(vals.b),
      }),
    [p, g, vals.a, vals.b]
  )

  return (
    <FrameVisualizer
      topicId="security/DiffieHellman"
      frames={frames}
      pseudocode={DH_PSEUDOCODE}
      info={{
        name: "Diffie–Hellman Key Exchange",
        summary:
          "Two parties derive the same secret over a public channel. An eavesdropper sees p, g, A and B, but recovering a or b means solving the discrete logarithm problem.",
        complexity:
          "O(log exponent) multiplications per side via square-and-multiply",
      }}
      inputs={
        <form
          className="d-flex flex-wrap gap-3 align-items-end justify-content-center w-100"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            const n = Object.fromEntries(
              FIELDS.map((f) => [f.key, Number(draft[f.key])])
            )
            const bad = FIELDS.find(
              (f) =>
                !Number.isInteger(n[f.key]) ||
                n[f.key] < f.min ||
                n[f.key] > f.max
            )
            if (bad)
              return setError(
                `${bad.label} must be a whole number from ${bad.min} to ${bad.max}.`
              )
            if (!isPrime(n.p)) return setError("p must be prime.")
            if (n.g >= n.p) return setError("g must be smaller than p.")
            setError(null)
            setParams({
              ...Object.fromEntries(
                FIELDS.map((f) => [f.key, String(n[f.key])])
              ),
              step: null,
            })
          }}
        >
          {FIELDS.map((f) => (
            <div
              className="frame-viz-field"
              key={f.key}
              style={{ minWidth: 120 }}
            >
              <label htmlFor={`dh-${f.key}`}>{f.label}</label>
              <input
                id={`dh-${f.key}`}
                type="number"
                className="form-control form-control-sm"
                value={draft[f.key] ?? ""}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, [f.key]: e.target.value }))
                }
              />
            </div>
          ))}
          <button type="submit" className="btn btn-primary btn-sm">
            Run
          </button>
          {error && (
            <div className="invalid-feedback w-100 text-center">{error}</div>
          )}
        </form>
      }
      render={(s) => {
        const pub = s.values.filter((v) => v.visibility === "public")
        const alice = s.values.filter(
          (v) =>
            v.visibility === "alice" ||
            v.visibility === "public" ||
            v.visibility === "shared"
        )
        const bob = s.values.filter(
          (v) =>
            v.visibility === "bob" ||
            v.visibility === "public" ||
            v.visibility === "shared"
        )
        return (
          <>
            <div className="dh-lanes">
              <Lane title="👩 Alice" who="alice" s={s} values={alice} />
              <section
                className={`dh-lane dh-eve ${s.wire ? "is-active" : ""}`}
                aria-label="Public network"
              >
                <h3>🕵️ Network (Eve sees)</h3>
                {s.wire && (
                  <div className={`dh-wire from-${s.wire.from}`}>
                    {s.wire.from === "alice" ? "→" : "←"} {s.wire.label} ={" "}
                    {s.wire.value}
                  </div>
                )}
                <dl>
                  {pub.map((v) => (
                    <div key={v.label} className="dh-val vis-public">
                      <dt>{v.label}</dt>
                      <dd>{v.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <Lane title="👨 Bob" who="bob" s={s} values={bob} />
            </div>
            {s.powTrace && (
              <div className="viz-panel">
                <h3>Square-and-multiply</h3>
                <ol className="dh-trace">
                  {s.powTrace.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ol>
              </div>
            )}
            <p className="small text-muted">
              Real deployments use primes of 2048+ bits (or elliptic curves);
              tiny numbers here keep the arithmetic readable.
            </p>
          </>
        )
      }}
    />
  )
}

export default DiffieHellmanPage
