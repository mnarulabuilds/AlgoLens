import { format } from "mathjs"

/** Turn a mathjs result into display text, mapping non-finite values to Error. */
export function formatCalculatorValue(value: unknown): string {
  if (value === undefined || value === null) return "Error"
  if (typeof value === "number" && !Number.isFinite(value)) return "Error"
  try {
    const text = String(format(value as never, { precision: 14 }))
    if (
      !text ||
      text === "undefined" ||
      text === "Infinity" ||
      text === "-Infinity" ||
      text === "NaN"
    ) {
      return "Error"
    }
    return text
  } catch {
    return "Error"
  }
}
