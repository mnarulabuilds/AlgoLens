import React from "react"
import { describe, it, expect, beforeEach } from "vitest"
import { render, screen, fireEvent, act } from "@testing-library/react"
import CommandPalette, { buildCommands } from "common/components/CommandPalette"
import { ThemeProvider } from "common/context/ThemeContext"
import { UserProvider } from "common/context/UserContext"
import {
  filterCommands,
  normalise,
  scoreMatch,
} from "common/helpers/commandSearch"

describe("command search", () => {
  it("normalises emoji and case", () => {
    expect(normalise("Sorting 📊")).toBe("sorting")
    expect(normalise("  A*   Path ")).toBe("a* path")
  })

  it("ranks prefix > word start > substring > subsequence", () => {
    expect(scoreMatch("sort", "Sorting")).toBeGreaterThan(
      scoreMatch("sort", "Topological Sort")
    )
    expect(scoreMatch("sort", "Topological Sort")).toBeGreaterThan(
      scoreMatch("ort", "Topological Sort")
    )
    expect(scoreMatch("dkst", "Dijkstra")).toBeGreaterThan(0)
    expect(scoreMatch("zzz", "Dijkstra")).toBe(-1)
    expect(scoreMatch("", "anything")).toBe(0)
  })

  it("builds commands for every visualizer and filters them", () => {
    const cmds = buildCommands([
      {
        id: "algo/Sorting",
        label: "Sorting",
        category: "Algorithms",
        route: "/algo/Sorting",
      },
    ])
    expect(cmds[0].group).toBe("Recent")
    expect(cmds.some((c) => c.route === "/dp/LCS")).toBe(true)
    expect(cmds.some((c) => c.group === "Learning paths")).toBe(true)
    const res = filterCommands(cmds, "knapsack")
    expect(res[0].route).toBe("/dp/Knapsack")
    expect(filterCommands(cmds, "", 3)).toHaveLength(3)
    expect(filterCommands(cmds, "qqqqqq")).toHaveLength(0)
    const sortHits = filterCommands(cmds, "sort").map((c) => c.title)
    expect(sortHits[0]?.toLowerCase()).toContain("sort")
    expect(sortHits.some((title) => /fourier/i.test(title))).toBe(false)
    expect(filterCommands(cmds, "dkst")[0]?.route).toBe("/algo/DijkstraGraph")
  })
})

const renderPalette = () =>
  render(
    <ThemeProvider>
      <UserProvider>
        <CommandPalette />
      </UserProvider>
    </ThemeProvider>
  )

describe("CommandPalette", () => {
  beforeEach(() => window.history.pushState(null, "", "/"))

  it("opens with Ctrl+K, filters, navigates with Enter", () => {
    renderPalette()
    expect(screen.queryByRole("dialog")).toBeNull()
    fireEvent.keyDown(window, { key: "k", ctrlKey: true })
    const input = screen.getByRole("combobox")
    fireEvent.change(input, { target: { value: "edit distance" } })
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("Edit Distance")
    fireEvent.keyDown(input, { key: "Enter" })
    expect(window.location.pathname).toBe("/dp/EditDistance")
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("supports arrow keys, escape, empty state and the open event", () => {
    renderPalette()
    act(() => {
      window.dispatchEvent(new Event("algolens:open-palette"))
    })
    const input = screen.getByRole("combobox")
    expect(screen.getByText("Actions")).toBeInTheDocument()
    fireEvent.keyDown(input, { key: "ArrowDown" })
    fireEvent.keyDown(input, { key: "ArrowDown" })
    fireEvent.keyDown(input, { key: "ArrowUp" })
    const options = screen.getAllByRole("option")
    expect(options[1]).toHaveAttribute("aria-selected", "true")
    fireEvent.change(input, { target: { value: "xyzxyzxyz" } })
    expect(screen.getByText(/No results/)).toBeInTheDocument()
    fireEvent.keyDown(input, { key: "Escape" })
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("runs actions on click and closes on backdrop click", () => {
    renderPalette()
    fireEvent.keyDown(window, { key: "k", metaKey: true })
    const before = document.documentElement.getAttribute("data-theme")
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "toggle dark" },
    })
    fireEvent.mouseDown(screen.getByText("Toggle dark / light mode"))
    expect(document.documentElement.getAttribute("data-theme")).not.toBe(before)

    fireEvent.keyDown(window, { key: "k", ctrlKey: true })
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "surprise" },
    })
    fireEvent.mouseEnter(screen.getAllByRole("option")[0])
    fireEvent.mouseDown(screen.getAllByRole("option")[0])
    expect(window.location.pathname.split("/").filter(Boolean)).toHaveLength(2)

    fireEvent.keyDown(window, { key: "k", ctrlKey: true })
    fireEvent.mouseDown(document.querySelector(".cmdk-backdrop") as Element)
    expect(screen.queryByRole("dialog")).toBeNull()
  })
})
