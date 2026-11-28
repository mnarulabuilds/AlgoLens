"use client"

import { useEffect } from "react"

/** Registers /sw.js in production builds for offline support. */
export default function ServiceWorkerRegistrar({
  basePath = "",
}: {
  basePath?: string
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return
    }
    navigator.serviceWorker
      .register(`${basePath}/sw.js`, { scope: `${basePath}/` })
      .catch(() => undefined)
  }, [basePath])
  return null
}
