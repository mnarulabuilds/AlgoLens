import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import DPTable, { DPLegend } from "common/components/DPTable"
import type { DPState } from "common/algorithms/dp"

const state: DPState = {
  table: [
    [0, 1, null],
    [-1, 2, null],
  ],
  rowLabels: ["r0", "r1"],
  colLabels: ["c0", "c1", "c2"],
  current: [1, 1],
  deps: [[0, 1]],
  path: [[0, 0]],
}

describe("DPTable", () => {
  it("renders labels, values and highlight classes", () => {
    const { container } = render(<DPTable state={state} caption="Test table" />)
    expect(screen.getByText("Test table")).toBeInTheDocument()
    expect(screen.getByText("r1")).toBeInTheDocument()
    expect(screen.getByText("c2")).toBeInTheDocument()
    expect(screen.getByText("∞")).toBeInTheDocument()
    expect(container.querySelector(".is-current")?.textContent).toBe("2")
    expect(container.querySelector(".is-dep")?.textContent).toBe("1")
    expect(container.querySelector(".is-path")?.textContent).toBe("0")
    expect(container.querySelectorAll(".is-empty")).toHaveLength(2)
  })

  it("renders nothing without state, and a legend", () => {
    const { container } = render(<DPTable state={undefined} />)
    expect(container.innerHTML).toBe("")
    render(<DPLegend />)
    expect(screen.getByText("Solution path")).toBeInTheDocument()
  })
})
