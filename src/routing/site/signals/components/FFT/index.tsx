import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import { FFT_PRESETS, FFT_PSEUDOCODE, radix2Fft } from "common/algorithms/fft"
import type { Complex, FftState } from "common/algorithms/fft"
import "./FFT.module.scss"

const NO_DEFAULTS: Record<string, string> = {}
type PresetKey = keyof typeof FFT_PRESETS

const fmt = (z: Complex) =>
  `${z.re.toFixed(2)}${z.im >= 0 ? "+" : ""}${z.im.toFixed(2)}i`

const FftView = ({ s }: { s: FftState }) => {
  const maxMag = Math.max(0.001, ...s.magnitudes)
  return (
    <>
      <div className="fft-row" aria-label="Complex bins">
        {s.values.map((z, i) => (
          <div
            key={i}
            className={`fft-bin ${s.highlight.includes(i) ? "is-hot" : ""}`}
          >
            <div className="small text-muted">k={i}</div>
            {fmt(z)}
          </div>
        ))}
      </div>
      <div className="fft-bars" aria-label="Magnitude spectrum">
        {s.magnitudes.map((m, i) => (
          <div
            key={i}
            className="fft-bar"
            style={{ height: `${(m / maxMag) * 100}%` }}
            title={`|X[${i}]| = ${m.toFixed(2)}`}
          />
        ))}
      </div>
    </>
  )
}

const FFTPage = () => {
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const key: PresetKey =
    (params.preset ?? "") in FFT_PRESETS
      ? (params.preset as PresetKey)
      : "cosine"
  const frames = useMemo(
    () => recordFrames(radix2Fft([...FFT_PRESETS[key].samples])),
    [key]
  )
  return (
    <FrameVisualizer
      topicId="signals/FFT"
      frames={frames}
      pseudocode={FFT_PSEUDOCODE}
      info={{
        name: "Fast Fourier Transform",
        summary:
          "The radix-2 FFT reorders samples by bit reversal, then combines pairs with butterflies. Each stage doubles the transform length until the full spectrum appears.",
        complexity: "O(n log n) versus O(n²) for a naive DFT",
      }}
      inputs={
        <PresetSelect
          id="fft-preset"
          label="Signal"
          value={key}
          options={(Object.keys(FFT_PRESETS) as PresetKey[]).map((k) => ({
            value: k,
            label: FFT_PRESETS[k].label,
          }))}
          onChange={(v) => setParams({ preset: v, step: null })}
        />
      }
      render={(s) => (
        <>
          <FftView s={s} />
          <div className="viz-panel">
            <h3>Stage</h3>
            <div className="viz-chips">
              <span className="viz-chip">{s.phase}</span>
              <span className="viz-chip">stage {s.stage}</span>
              {s.twiddle && (
                <span className="viz-chip">ω = {fmt(s.twiddle)}</span>
              )}
            </div>
          </div>
        </>
      )}
    />
  )
}

export default FFTPage
