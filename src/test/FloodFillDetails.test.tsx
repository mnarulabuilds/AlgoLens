import React from "react"
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import DetailsPane from "../routing/site/algo/components/FloodFill/DetailsPane"

describe("FloodFill DetailsPane", () => {
  it("renders pixel channels as text nodes", () => {
    const { container } = render(
      <DetailsPane pixel={{ r: 12, g: 34, b: 56, a: 255 }} />
    )
    expect(screen.getByText("R: 12")).toBeInTheDocument()
    expect(screen.getByText("G: 34")).toBeInTheDocument()
    expect(screen.getByText("B: 56")).toBeInTheDocument()
    expect(screen.getByText("A: 255")).toBeInTheDocument()
    expect(container.innerHTML).not.toContain("<br")
  })
})
