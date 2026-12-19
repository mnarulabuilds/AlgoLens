import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import React from "react"
import SearchSuggestions, {
  optionMatchesQuery,
} from "../common/components/SearchSuggestions"

const searchOps = [
  {
    title: "Algorithms 🧠 : Sorting 📊",
    route: "/algo/Sorting",
    topicId: "algo/Sorting",
    topicLabel: "Sorting 📊",
    categoryLabel: "Algorithms 🧠",
  },
  {
    title: "Game Zone 🎮 : 2048 Game 🔢",
    route: "/games/Game2048",
    topicId: "games/Game2048",
    topicLabel: "2048 Game 🔢",
    categoryLabel: "Game Zone 🎮",
  },
  {
    title: "Signals 📡 : Fast Fourier Transform 🌊",
    route: "/signals/FFT",
    topicId: "signals/FFT",
    topicLabel: "Fast Fourier Transform 🌊",
    categoryLabel: "Signals 📡",
  },
  {
    title: "Physics ⚛️ : Lorentz Force : Magnetic Field 🧲",
    route: "/physics/MagneticField",
    topicId: "physics/MagneticField",
    topicLabel: "Lorentz Force : Magnetic Field 🧲",
    categoryLabel: "Physics ⚛️",
  },
]

describe("SearchSuggestions", () => {
  it("filters and selects a result with the keyboard", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <SearchSuggestions
        id="site-search"
        searchOps={searchOps}
        updateSelection={onSelect}
      />
    )

    const input = screen.getByRole("combobox", { name: "Search visualizers" })
    await user.type(input, "2048")
    expect(screen.getByRole("listbox")).toBeInTheDocument()

    await user.keyboard("{ArrowDown}{Enter}")
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ route: "/games/Game2048" })
    )
  })

  it("wraps active index with ArrowUp", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <SearchSuggestions searchOps={searchOps} updateSelection={onSelect} />
    )

    const input = screen.getByRole("combobox", { name: "Search visualizers" })
    await user.type(input, "sort")
    await user.keyboard("{ArrowUp}{Enter}")

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ route: "/algo/Sorting" })
    )
  })

  it("matches abbreviations and topic ids that are missing from the title", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <SearchSuggestions searchOps={searchOps} updateSelection={onSelect} />
    )

    const input = screen.getByRole("combobox", { name: "Search visualizers" })
    await user.type(input, "fft")
    expect(
      screen.getByRole("option", { name: /Fast Fourier Transform/ })
    ).toBeInTheDocument()
    await user.keyboard("{Enter}")
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ route: "/signals/FFT" })
    )
    expect(
      optionMatchesQuery(
        {
          topicId: "robotics/InverseKinematics",
          topicLabel: "Inverse Kinematics",
        },
        "ik"
      )
    ).toBe(true)
  })

  it("keeps the full topic label when it contains a colon", async () => {
    const user = userEvent.setup()
    render(<SearchSuggestions searchOps={searchOps} />)
    const input = screen.getByRole("combobox", { name: "Search visualizers" })
    await user.type(input, "magnetic")
    expect(
      screen.getByRole("option", { name: /Lorentz Force : Magnetic Field/ })
    ).toBeInTheDocument()
  })

  it("closes the listbox on Escape", async () => {
    const user = userEvent.setup()

    render(<SearchSuggestions searchOps={searchOps} />)

    const input = screen.getByRole("combobox", { name: "Search visualizers" })
    await user.type(input, "sort")
    expect(screen.getByRole("listbox")).toBeInTheDocument()

    await user.keyboard("{Escape}")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })
})
