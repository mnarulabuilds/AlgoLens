import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type Complex = { re: number; im: number }

export type FftState = {
  n: number
  stage: number
  values: Complex[]
  highlight: number[]
  twiddle?: Complex
  phase: "input" | "bitrev" | "butterfly" | "done"
  magnitudes: number[]
}

export const FFT_PSEUDOCODE: PseudocodeLine[] = [
  L("fft(a[0..n)):  // n is a power of two"),
  L("bit-reverse permute a", 1),
  L("for len = 2, 4, …, n:", 1),
  L("for each block of length len:", 2),
  L("butterfly: u = even, v = ω · odd", 3),
  L("even = u + v; odd = u − v", 3),
]

export const FFT_PRESETS: Record<
  string,
  { label: string; samples: number[] }
> = {
  ramp: { label: "Ramp 0..7", samples: [0, 1, 2, 3, 4, 5, 6, 7] },
  impulse: { label: "Impulse", samples: [1, 0, 0, 0, 0, 0, 0, 0] },
  cosine: {
    label: "One cosine cycle",
    samples: [1, 0.707, 0, -0.707, -1, -0.707, 0, 0.707],
  },
  square: { label: "Square wave", samples: [1, 1, 1, 1, -1, -1, -1, -1] },
}

const c = (re: number, im = 0): Complex => ({ re, im })
const add = (a: Complex, b: Complex): Complex => c(a.re + b.re, a.im + b.im)
const sub = (a: Complex, b: Complex): Complex => c(a.re - b.re, a.im - b.im)
const mul = (a: Complex, b: Complex): Complex =>
  c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re)
const mag = (a: Complex) => Math.hypot(a.re, a.im)

function bitReverse(n: number, bits: number): number {
  let x = 0
  for (let i = 0; i < bits; i++) {
    x = (x << 1) | ((n >> i) & 1)
  }
  return x
}

export function dft(samples: number[]): Complex[] {
  const n = samples.length
  return Array.from({ length: n }, (_, k) => {
    let re = 0
    let im = 0
    for (let t = 0; t < n; t++) {
      const ang = (-2 * Math.PI * k * t) / n
      re += samples[t] * Math.cos(ang)
      im += samples[t] * Math.sin(ang)
    }
    return c(re, im)
  })
}

export function* radix2Fft(samples: number[]): FrameGenerator<FftState> {
  const n = samples.length
  const bits = Math.round(Math.log2(n))
  const values: Complex[] = samples.map((x) => c(x, 0))
  const snap = (extra: Partial<FftState> = {}): FftState => ({
    n,
    stage: extra.stage ?? 0,
    values: values.map((v) => ({ ...v })),
    highlight: extra.highlight ?? [],
    twiddle: extra.twiddle,
    phase: extra.phase ?? "input",
    magnitudes: values.map(mag),
  })

  yield {
    line: 0,
    note: `Input x[n], n = ${n}`,
    state: snap({ phase: "input" }),
  }

  const copy = values.map((v) => ({ ...v }))
  for (let i = 0; i < n; i++) {
    values[i] = copy[bitReverse(i, bits)]
  }
  yield {
    line: 1,
    note: "Bit-reverse permute so butterflies can run in place",
    state: snap({
      phase: "bitrev",
      highlight: values.map((_, i) => i),
    }),
  }

  let stage = 1
  for (let len = 2; len <= n; len *= 2) {
    const half = len / 2
    const step = (-2 * Math.PI) / len
    for (let start = 0; start < n; start += len) {
      for (let j = 0; j < half; j++) {
        const even = start + j
        const odd = start + j + half
        const w = c(Math.cos(step * j), Math.sin(step * j))
        const u = values[even]
        const v = mul(w, values[odd])
        yield {
          line: 4,
          note: `Stage ${stage}: butterfly (${even}, ${odd}), ω = ${w.re.toFixed(
            2
          )}${w.im >= 0 ? "+" : ""}${w.im.toFixed(2)}i`,
          state: snap({
            phase: "butterfly",
            stage,
            highlight: [even, odd],
            twiddle: w,
          }),
        }
        values[even] = add(u, v)
        values[odd] = sub(u, v)
        yield {
          line: 5,
          note: `X[${even}] = u+v, X[${odd}] = u−v`,
          state: snap({
            phase: "butterfly",
            stage,
            highlight: [even, odd],
            twiddle: w,
          }),
        }
      }
    }
    stage++
  }

  yield {
    line: 0,
    note: "FFT complete. Magnitudes |X[k]| are the spectrum.",
    state: snap({ phase: "done", stage }),
  }
}

export function fftValues(samples: number[]): Complex[] {
  let last: FftState | undefined
  for (const f of radix2Fft(samples)) last = f.state
  return last?.values ?? []
}
