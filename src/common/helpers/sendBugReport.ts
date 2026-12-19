export type BugReportPayload = {
  title: string
  description: string
  file: File | null
  reporterEmail?: string
}

export const BUG_REPORT_LIMITS = {
  title: 120,
  description: 4000,
  email: 254,
} as const

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit"

export function isBugReportConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim())
}

export function clampBugReportField(value: string, max: number): string {
  return value.slice(0, max)
}

export function assertBugReportLengths(payload: {
  title: string
  description: string
  reporterEmail?: string
}): void {
  if (payload.title.length > BUG_REPORT_LIMITS.title) {
    throw new Error(
      `Bug title must be ${BUG_REPORT_LIMITS.title} characters or fewer.`
    )
  }
  if (payload.description.length > BUG_REPORT_LIMITS.description) {
    throw new Error(
      `Description must be ${BUG_REPORT_LIMITS.description} characters or fewer.`
    )
  }
  if (
    payload.reporterEmail &&
    payload.reporterEmail.length > BUG_REPORT_LIMITS.email
  ) {
    throw new Error(
      `Email must be ${BUG_REPORT_LIMITS.email} characters or fewer.`
    )
  }
}

export async function sendBugReportEmail(
  payload: BugReportPayload
): Promise<void> {
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim()
  if (!accessKey) {
    throw new Error(
      "Bug reporting is not configured. Add NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY to your .env file."
    )
  }

  const title = payload.title.trim()
  const description = payload.description.trim()
  const reporterEmail = payload.reporterEmail?.trim() || undefined

  if (!title || !description) {
    throw new Error("Title and description are required.")
  }

  assertBugReportLengths({ title, description, reporterEmail })

  const body: Record<string, string> = {
    access_key: accessKey,
    subject: `[AlgoLens Bug] ${title}`,
    from_name: "AlgoLens Bug Report",
    botcheck: "",
    bug_title: title,
    description,
    page_url: window.location.href,
    user_agent: navigator.userAgent,
    submitted_at: new Date().toISOString(),
  }

  if (reporterEmail) {
    body.email = reporterEmail
    body.replyto = reporterEmail
  }

  if (payload.file) {
    body.attachment_name = payload.file.name
    body.attachment_type = payload.file.type || "unknown"
    body.attachment_size_kb = String(Math.round(payload.file.size / 1024))
    body.attachment_note =
      "A file was selected in the form; binary attachments require Web3Forms Pro. Filename and size are included above."
  }

  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  })

  let data: { success?: boolean; message?: string } = {}
  try {
    data = await response.json()
  } catch {
    // non-JSON error body
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || "Failed to send bug report. Please try again."
    )
  }
}
