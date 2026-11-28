import React, { useCallback, useState } from "react"
import { FaCode } from "react-icons/fa"
import { copyToClipboard } from "common/helpers/copyToClipboard"

/** Builds the iframe snippet for the current page. */
export function buildEmbedSnippet(href: string, title: string): string {
  const url = new URL(href)
  url.searchParams.set("embed", "1")
  url.hash = ""
  const safeTitle = title.replace(/"/g, "&quot;")
  return `<iframe src="${url.toString()}" title="${safeTitle}" width="100%" height="680" style="border:0;border-radius:8px" loading="lazy" allow="clipboard-write"></iframe>`
}

const EmbedButton = ({ title }: { title: string }) => {
  const [copied, setCopied] = useState(false)
  const onCopy = useCallback(async () => {
    const ok = await copyToClipboard(
      buildEmbedSnippet(window.location.href, title)
    )
    if (!ok) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }, [title])

  return (
    <button
      type="button"
      className="copy-share-link"
      onClick={onCopy}
      aria-label="Copy embed code for this visualizer"
      title="Copy <iframe> embed code"
    >
      <FaCode aria-hidden="true" />
      <span>{copied ? "Copied!" : "Embed"}</span>
    </button>
  )
}

export default EmbedButton
