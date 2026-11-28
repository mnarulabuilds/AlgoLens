"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { siteSuggestions, pages } from "routing/base/routes"
import { LEARNING_PATHS } from "routing/base/learningPaths"
import { useTheme } from "common/context/ThemeContext"
import { useUser } from "common/context/UserContext"
import { filterCommands } from "common/helpers/commandSearch"
import type { Command } from "common/helpers/commandSearch"
import "./CommandPalette.module.scss"

export function buildCommands(
  recent: { id: string; label: string; category: string; route: string }[] = []
): Command[] {
  const recentCmds: Command[] = recent.slice(0, 5).map((r) => ({
    id: `recent:${r.id}`,
    title: r.label,
    hint: r.category,
    group: "Recent",
    route: r.route,
  }))
  const actions: Command[] = [
    { id: "go-home", title: "Go to Home", group: "Actions", route: "/" },
    {
      id: "go-profile",
      title: "Open Profile & Favorites",
      group: "Actions",
      route: "/profile",
      keywords: "favorites progress",
    },
    {
      id: "toggle-theme",
      title: "Toggle dark / light mode",
      group: "Actions",
      action: "toggle-theme",
      keywords: "theme dark light",
    },
    {
      id: "random",
      title: "Surprise me (random visualizer)",
      group: "Actions",
      action: "random",
      keywords: "random shuffle lucky",
    },
  ]
  const visualizers: Command[] = siteSuggestions.map((s) => ({
    id: `viz:${s.topicId}`,
    title: s.topicLabel,
    hint: s.categoryLabel,
    group: "Visualizers",
    route: s.route,
    keywords: `${s.topicId} ${s.difficulty}`,
  }))
  const categories: Command[] = pages.map((p) => ({
    id: `cat:${p.topic}`,
    title: p.label,
    hint: `${p.pages.length} visualizers`,
    group: "Categories",
    route: `/${p.topic}`,
  }))
  const paths: Command[] = LEARNING_PATHS.map((p) => ({
    id: `path:${p.id}`,
    title: `${p.icon} ${p.title}`,
    hint: `${p.steps.length} steps`,
    group: "Learning paths",
    route: p.steps[0]?.route,
    keywords: p.description,
  }))
  return [...recentCmds, ...actions, ...visualizers, ...categories, ...paths]
}

const isOpenShortcut = (e: KeyboardEvent) =>
  (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k"

export default function CommandPalette() {
  const router = useRouter()
  const { toggleTheme } = useTheme()
  const { recentlyViewed } = useUser()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  const commands = useMemo(() => buildCommands(recentlyViewed), [
    recentlyViewed,
  ])
  const results = useMemo(() => filterCommands(commands, query), [
    commands,
    query,
  ])

  const close = useCallback(() => {
    setOpen(false)
    setQuery("")
    setActive(0)
    restoreFocus.current?.focus?.()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isOpenShortcut(e)) {
        e.preventDefault()
        setOpen((o) => {
          if (!o) restoreFocus.current = document.activeElement as HTMLElement
          return !o
        })
      }
    }
    const onOpenEvent = () => {
      restoreFocus.current = document.activeElement as HTMLElement
      setOpen(true)
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("algolens:open-palette", onOpenEvent)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("algolens:open-palette", onOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => setActive(0), [query])

  const run = useCallback(
    (cmd: Command | undefined) => {
      if (!cmd) return
      if (cmd.action === "toggle-theme") toggleTheme()
      else if (cmd.action === "random") {
        const pick =
          siteSuggestions[Math.floor(Math.random() * siteSuggestions.length)]
        router.push(pick.route)
      } else if (cmd.route) router.push(cmd.route)
      close()
    },
    [toggleTheme, router, close]
  )

  if (!open) return null

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      run(results[active])
    } else if (e.key === "Escape") {
      e.preventDefault()
      close()
    }
  }

  let lastGroup = ""
  return (
    <div
      className="cmdk-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        <input
          ref={inputRef}
          className="cmdk-input"
          placeholder="Search visualizers, categories, actions…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKey}
          role="combobox"
          aria-expanded="true"
          aria-controls="cmdk-list"
          aria-activedescendant={
            results[active] ? `cmdk-${results[active].id}` : undefined
          }
          aria-autocomplete="list"
        />
        <ul id="cmdk-list" className="cmdk-list" role="listbox">
          {results.length === 0 && (
            <li className="cmdk-empty" role="option" aria-selected="false">
              No results for “{query}”
            </li>
          )}
          {results.map((cmd, i) => {
            const header =
              !query.trim() && cmd.group !== lastGroup ? cmd.group : null
            lastGroup = cmd.group
            return (
              <React.Fragment key={cmd.id}>
                {header && (
                  <li className="cmdk-group" role="presentation">
                    {header}
                  </li>
                )}
                <li
                  id={`cmdk-${cmd.id}`}
                  role="option"
                  aria-selected={i === active}
                  className={`cmdk-item ${i === active ? "is-active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    run(cmd)
                  }}
                >
                  <span className="cmdk-title">{cmd.title}</span>
                  {cmd.hint && <span className="cmdk-hint">{cmd.hint}</span>}
                </li>
              </React.Fragment>
            )
          })}
        </ul>
        <div className="cmdk-footer">
          <kbd>↑</kbd>
          <kbd>↓</kbd> navigate · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close
        </div>
      </div>
    </div>
  )
}
