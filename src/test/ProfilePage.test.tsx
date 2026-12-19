import React from "react"
import { describe, it, expect, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { UserProvider, useUser } from "common/context/UserContext"
import ProfilePage from "dashboard/ProfilePage"

const topic = {
  id: "algo/Sorting",
  label: "Sorting",
  category: "Algorithms",
  route: "/algo/Sorting",
}

function SeedFavorites() {
  const { addFavorite, addToRecentlyViewed } = useUser()
  return (
    <button
      type="button"
      onClick={() => {
        addFavorite(topic)
        addToRecentlyViewed(topic)
      }}
    >
      Seed
    </button>
  )
}

describe("ProfilePage", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("shows the guest profile and empty favorites", async () => {
    render(
      <UserProvider>
        <ProfilePage />
      </UserProvider>
    )

    expect(
      await screen.findByRole("heading", { name: "Guest User" })
    ).toBeInTheDocument()
    expect(screen.getByText("No favorites yet")).toBeInTheDocument()
  })

  it("lets the user edit their display name", async () => {
    const user = userEvent.setup()
    render(
      <UserProvider>
        <ProfilePage />
      </UserProvider>
    )

    await screen.findByRole("heading", { name: "Guest User" })
    await user.click(screen.getByTitle("Edit name"))
    const input = screen.getByPlaceholderText("Enter your name")
    await user.clear(input)
    await user.type(input, "Ada")
    await user.click(screen.getByRole("button", { name: "Save" }))
    expect(screen.getByRole("heading", { name: "Ada" })).toBeInTheDocument()
  })

  it("lists favorites and switches to learning paths", async () => {
    const user = userEvent.setup()
    render(
      <UserProvider>
        <SeedFavorites />
        <ProfilePage />
      </UserProvider>
    )

    await user.click(screen.getByRole("button", { name: "Seed" }))
    await waitFor(() => {
      expect(screen.getByText("Sorting")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: /Paths/ }))
    expect(screen.getByText("Intro to Graph Algorithms")).toBeInTheDocument()
  })

  it("shows recent history and can clear it", async () => {
    const user = userEvent.setup()
    render(
      <UserProvider>
        <SeedFavorites />
        <ProfilePage />
      </UserProvider>
    )

    await user.click(screen.getByRole("button", { name: "Seed" }))
    await user.click(screen.getByRole("button", { name: /Recent/ }))
    expect(await screen.findByText("Sorting")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Clear History/ }))
    expect(screen.getByText("No recent activity")).toBeInTheDocument()
  })
})
