import React from "react"
import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import {
  EmbedProvider,
  useEmbed,
  isEmbedSearch,
} from "common/context/EmbedContext"
import EmbedButton, { buildEmbedSnippet } from "common/components/EmbedButton"
import * as clipboard from "common/helpers/copyToClipboard"

const Probe = () => <span>{useEmbed() ? "embed" : "full"}</span>

describe("embed mode", () => {
  afterEach(() => {
    window.history.pushState(null, "", "/")
    document.documentElement.removeAttribute("data-embed")
    vi.restoreAllMocks()
  })

  it("parses the query", () => {
    expect(isEmbedSearch("?embed=1")).toBe(true)
    expect(isEmbedSearch("?embed=true&x=1")).toBe(true)
    expect(isEmbedSearch("?embed=0")).toBe(false)
    expect(isEmbedSearch("")).toBe(false)
  })

  it("provides embed state from the URL", async () => {
    window.history.pushState(null, "", "/algo/Sorting/?embed=1")
    render(
      <EmbedProvider>
        <Probe />
      </EmbedProvider>
    )
    await waitFor(() => expect(screen.getByText("embed")).toBeInTheDocument())
    expect(document.documentElement.getAttribute("data-embed")).toBe("true")
  })

  it("defaults to full mode", () => {
    render(
      <EmbedProvider>
        <Probe />
      </EmbedProvider>
    )
    expect(screen.getByText("full")).toBeInTheDocument()
  })

  it("builds an iframe snippet", () => {
    const s = buildEmbedSnippet(
      "https://x.dev/algo/Sorting/?seed=4#top",
      'Say "hi"'
    )
    expect(s).toContain(
      'src="https://x.dev/algo/Sorting/?seed=4&amp;embed=1"'.replace(
        "&amp;",
        "&"
      )
    )
    expect(s).toContain('title="Say &quot;hi&quot;"')
    expect(s).not.toContain("#top")
  })

  it("copies the snippet", async () => {
    const spy = vi.spyOn(clipboard, "copyToClipboard").mockResolvedValue(true)
    render(<EmbedButton title="Sorting" />)
    fireEvent.click(screen.getByRole("button", { name: /embed code/ }))
    await waitFor(() => expect(screen.getByText("Copied!")).toBeInTheDocument())
    expect(spy.mock.calls[0][0]).toContain("<iframe")
  })

  it("does nothing when copy fails", async () => {
    vi.spyOn(clipboard, "copyToClipboard").mockResolvedValue(false)
    render(<EmbedButton title="Sorting" />)
    fireEvent.click(screen.getByRole("button", { name: /embed code/ }))
    await new Promise((r) => setTimeout(r, 10))
    expect(screen.getByText("Embed")).toBeInTheDocument()
  })
})
