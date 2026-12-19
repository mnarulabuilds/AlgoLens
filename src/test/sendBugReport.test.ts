import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  BUG_REPORT_LIMITS,
  assertBugReportLengths,
  clampBugReportField,
  isBugReportConfigured,
  sendBugReportEmail,
} from "../common/helpers/sendBugReport"

describe("sendBugReport", () => {
  const originalKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = originalKey
    vi.unstubAllGlobals()
  })

  it("reports whether bug reporting is configured", () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = ""
    expect(isBugReportConfigured()).toBe(false)

    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = "test-key"
    expect(isBugReportConfigured()).toBe(true)
  })

  it("throws when the access key is missing", async () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = ""

    await expect(
      sendBugReportEmail({
        title: "Broken sort",
        description: "Steps...",
        file: null,
      })
    ).rejects.toThrow("Bug reporting is not configured")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("submits a bug report when configured", async () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = "test-key"
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    } as Response)

    await sendBugReportEmail({
      title: "Broken sort",
      description: "Steps to reproduce",
      file: null,
      reporterEmail: "dev@example.com",
    })

    expect(fetch).toHaveBeenCalledWith(
      "https://api.web3forms.com/submit",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
      })
    )

    const [, requestInit] = vi.mocked(fetch).mock.calls[0]
    const body = JSON.parse(String(requestInit?.body))
    expect(body.access_key).toBe("test-key")
    expect(body.bug_title).toBe("Broken sort")
    expect(body.email).toBe("dev@example.com")
  })

  it("includes attachment metadata when a file is provided", async () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = "test-key"
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    } as Response)

    const file = new File(["bytes"], "screenshot.png", { type: "image/png" })
    await sendBugReportEmail({
      title: "UI glitch",
      description: "See attachment",
      file,
    })

    const [, requestInit] = vi.mocked(fetch).mock.calls[0]
    const body = JSON.parse(String(requestInit?.body))
    expect(body.attachment_name).toBe("screenshot.png")
    expect(body.attachment_type).toBe("image/png")
  })

  it("throws a generic error when the API body is not JSON", async () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = "test-key"
    vi.mocked(fetch).mockResolvedValue(
      new Response("not json", { status: 500 })
    )

    await expect(
      sendBugReportEmail({ title: "Bug", description: "Details", file: null })
    ).rejects.toThrow("Failed to send bug report")
  })

  it("throws when the API returns an error", async () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = "test-key"
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({ success: false, message: "Invalid access key" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    )

    await expect(
      sendBugReportEmail({ title: "Bug", description: "Details", file: null })
    ).rejects.toThrow("Invalid access key")
  })

  it("rejects reports that exceed field length limits", async () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = "test-key"

    await expect(
      sendBugReportEmail({
        title: "x".repeat(BUG_REPORT_LIMITS.title + 1),
        description: "Details",
        file: null,
      })
    ).rejects.toThrow("Bug title must be")

    await expect(
      sendBugReportEmail({
        title: "Bug",
        description: "y".repeat(BUG_REPORT_LIMITS.description + 1),
        file: null,
      })
    ).rejects.toThrow("Description must be")

    await expect(
      sendBugReportEmail({
        title: "Bug",
        description: "Details",
        file: null,
        reporterEmail: `${"a".repeat(BUG_REPORT_LIMITS.email)}@x.com`,
      })
    ).rejects.toThrow("Email must be")

    expect(fetch).not.toHaveBeenCalled()
  })

  it("clamps form fields and asserts lengths", () => {
    expect(clampBugReportField("abcdef", 3)).toBe("abc")
    expect(() =>
      assertBugReportLengths({ title: "ok", description: "ok" })
    ).not.toThrow()
  })

  it("rejects empty titles or descriptions", async () => {
    process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY = "test-key"
    await expect(
      sendBugReportEmail({ title: "  ", description: "Details", file: null })
    ).rejects.toThrow("Title and description are required")
    expect(fetch).not.toHaveBeenCalled()
  })
})
