import { describe, it, expect } from "vitest"
import {
  categoryIcons,
  categoryDescriptions,
  getCategoryLabel,
  getCategoryIcon,
} from "../common/helpers/categories"
import { pages } from "../routing/base/routes"

describe("categories helpers", () => {
  it("provides icons and descriptions for every registered category", () => {
    for (const category of pages) {
      expect(categoryIcons[category.topic]).toBeDefined()
      expect(categoryDescriptions[category.topic]).toBeTruthy()
    }
  })

  it("returns category labels from the route registry", () => {
    expect(getCategoryLabel("algo")).toBe("Algorithms 🧠")
    expect(getCategoryLabel("games")).toBe("Game Zone 🎮")
    expect(getCategoryLabel("unknown")).toBeUndefined()
  })

  it("falls back to a default icon for unknown categories", () => {
    expect(getCategoryIcon("unknown")).toBeDefined()
    expect(getCategoryIcon("algo")).toBe(categoryIcons.algo)
  })
})
