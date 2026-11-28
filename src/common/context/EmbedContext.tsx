import React, { createContext, useContext, useEffect, useState } from "react"

const EmbedContext = createContext(false)

/** True when the page is loaded with ?embed=1 (e.g. inside an iframe). */
export function isEmbedSearch(search: string): boolean {
  const v = new URLSearchParams(search).get("embed")
  return v === "1" || v === "true"
}

export function EmbedProvider({ children }: { children: React.ReactNode }) {
  // Static export: read the query on the client after hydration.
  const [embed, setEmbed] = useState(false)
  useEffect(() => {
    const on = isEmbedSearch(window.location.search)
    setEmbed(on)
    if (on) document.documentElement.setAttribute("data-embed", "true")
    else document.documentElement.removeAttribute("data-embed")
  }, [])
  return <EmbedContext.Provider value={embed}>{children}</EmbedContext.Provider>
}

export const useEmbed = () => useContext(EmbedContext)
