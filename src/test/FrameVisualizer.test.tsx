import React from "react"
import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { UserProvider } from "common/context/UserContext"
import FrameVisualizer, { PresetSelect } from "common/player/FrameVisualizer"
import type { Frame } from "common/player/frames"

const frames: Frame<string>[] = [
  { state: "start", line: 0, note: "begin" },
  { state: "middle", line: 1, note: "work" },
  { state: "end", line: 2, note: "done" },
]

describe("FrameVisualizer", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/")
  })

  it("renders the first frame, info, and pseudocode", () => {
    render(
      <UserProvider>
        <FrameVisualizer
          topicId="algo/Demo"
          frames={frames}
          info={{
            name: "Demo",
            summary: "A tiny demo algorithm.",
            complexity: "O(n)",
          }}
          pseudocode={[
            { text: "start", indent: 0 },
            { text: "work", indent: 0 },
            { text: "end", indent: 0 },
          ]}
          render={(state) => <p>state:{state}</p>}
        />
      </UserProvider>
    )

    expect(screen.getByText("state:start")).toBeInTheDocument()
    expect(screen.getAllByText("Demo").length).toBeGreaterThan(0)
    expect(screen.getByText("A tiny demo algorithm.")).toBeInTheDocument()
    expect(screen.getByText("O(n)")).toBeInTheDocument()
  })

  it("steps forward and writes ?step= into the URL", async () => {
    const user = userEvent.setup()
    render(
      <UserProvider>
        <FrameVisualizer
          topicId="algo/Demo"
          frames={frames}
          info={{ name: "Demo", summary: "Steps." }}
          pseudocode={[{ text: "start", indent: 0 }]}
          render={(state) => <p>state:{state}</p>}
        />
      </UserProvider>
    )

    await user.click(screen.getByRole("button", { name: "Next step" }))
    expect(screen.getByText("state:middle")).toBeInTheDocument()
    expect(window.location.search).toContain("step=1")
  })

  it("renders optional inputs and aside content", () => {
    render(
      <UserProvider>
        <FrameVisualizer
          topicId="algo/Demo"
          frames={frames}
          info={{ name: "Demo", summary: "Steps." }}
          pseudocode={[{ text: "start", indent: 0 }]}
          inputs={<label htmlFor="n">N</label>}
          aside={(state) => <p>aside:{state}</p>}
          render={(state) => <p>state:{state}</p>}
        />
      </UserProvider>
    )

    expect(screen.getByText("N")).toBeInTheDocument()
    expect(screen.getByText("aside:start")).toBeInTheDocument()
  })
})

describe("PresetSelect", () => {
  it("notifies when the selection changes", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <PresetSelect
        id="preset"
        label="Preset"
        value="a"
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        onChange={onChange}
      />
    )

    await user.selectOptions(screen.getByLabelText("Preset"), "b")
    expect(onChange).toHaveBeenCalledWith("b")
  })
})
