import React, { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { AiOutlineSearch } from "react-icons/ai"
import parse from "autosuggest-highlight/parse"
import match from "autosuggest-highlight/match"
import { normalise, scoreMatch } from "common/helpers/commandSearch"
import "./SearchSuggestions.module.scss"

export type SearchOption = {
  title?: string
  data?: string
  route?: string
  path?: string
  topicId?: string
  topicLabel?: string
  categoryLabel?: string
  [key: string]: unknown
}

type SearchSuggestionsProps = {
  id?: string
  searchOps: SearchOption[]
  updateSelection?: (selection: SearchOption) => void
}

type FlatOption = SearchOption & {
  displayTitle: string
  category: string
  optionId: string
}

type OptionGroup = {
  category: string
  options: FlatOption[]
}

const SEARCH_FIELDS: (keyof SearchOption)[] = [
  "title",
  "data",
  "topicId",
  "topicLabel",
  "categoryLabel",
  "route",
  "path",
]

export function optionSearchText(option: SearchOption): string {
  return SEARCH_FIELDS.map((key) => option[key])
    .filter(
      (value): value is string => typeof value === "string" && value.length > 0
    )
    .join(" ")
}

function compact(text: string): string {
  return text.replace(/\s+/g, "")
}

function initials(text: string): string {
  return text
    .split(" ")
    .map((word) => word[0] ?? "")
    .join("")
}

export function optionMatchScore(option: SearchOption, query: string): number {
  const raw = query.trim()
  if (!raw) return -1
  const q = compact(raw.toLowerCase())
  const labels = [
    option.title || "",
    option.topicLabel || "",
    option.data || "",
    option.topicId || "",
    option.route || "",
  ]
  let best = -1
  for (const label of labels) {
    const normalised = normalise(label)
    if (!normalised) continue
    if (compact(normalised).includes(q)) best = Math.max(best, 1000)
    const init = initials(normalised)
    if (q.length >= 2 && (init === q || init.includes(q))) {
      best = Math.max(best, 920)
    }
    const substringScore = scoreMatch(raw, label)
    // scoreMatch returns >= 600 for substring hits and < 600 for loose
    // subsequences. Keep header search on substring/abbreviation matches.
    if (substringScore >= 600) best = Math.max(best, substringScore)
  }
  return best
}

export function optionMatchesQuery(
  option: SearchOption,
  query: string
): boolean {
  return optionMatchScore(option, query) >= 0
}

function toFlatOption(option: SearchOption, index: number): FlatOption {
  const rawTitle = option.title || option.topicLabel || option.data || ""
  const separator = " : "
  const splitAt = rawTitle.indexOf(separator)
  const category =
    option.categoryLabel ||
    (splitAt >= 0 ? rawTitle.slice(0, splitAt) : rawTitle) ||
    "Other"
  const title =
    option.topicLabel ||
    (splitAt >= 0 ? rawTitle.slice(splitAt + separator.length) : rawTitle)
  return {
    ...option,
    displayTitle: title,
    category,
    optionId: `${category}-${index}`,
  }
}

function groupOptions(options: FlatOption[]): OptionGroup[] {
  const groups: OptionGroup[] = []
  const indexByCategory = new Map<string, number>()
  for (const option of options) {
    let groupIndex = indexByCategory.get(option.category)
    if (groupIndex === undefined) {
      groupIndex = groups.length
      indexByCategory.set(option.category, groupIndex)
      groups.push({ category: option.category, options: [] })
    }
    groups[groupIndex].options.push(option)
  }
  return groups
}

export default function SearchSuggestions(props: SearchSuggestionsProps) {
  const listboxId = props.id ? `${props.id}-listbox` : "search-listbox"
  const [open, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [activeIndex, setActiveIndex] = useState(-1)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const skipOpenRef = useRef(false)

  const filteredOptions = useMemo(() => {
    const query = inputValue.trim()
    if (!query) return []
    return props.searchOps
      .map((option) => ({ option, score: optionMatchScore(option, query) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.option)
  }, [inputValue, props.searchOps])

  useEffect(() => {
    if (skipOpenRef.current) {
      skipOpenRef.current = false
      setOpen(false)
      setActiveIndex(-1)
      return
    }
    setOpen(filteredOptions.length > 0)
    setActiveIndex(filteredOptions.length > 0 ? 0 : -1)
  }, [filteredOptions])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null
      if (
        dropdownRef.current &&
        target &&
        !dropdownRef.current.contains(target)
      ) {
        setOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const groupedOptions = useMemo(() => {
    return groupOptions(filteredOptions.map(toFlatOption))
  }, [filteredOptions])

  const visualOptions = useMemo(
    () => groupedOptions.flatMap((group) => group.options),
    [groupedOptions]
  )

  const handleSelect = useCallback(
    (option: SearchOption) => {
      skipOpenRef.current = true
      setInputValue(option.title || option.data || "")
      setOpen(false)
      setActiveIndex(-1)
      props.updateSelection?.({ ...option })
    },
    [props.updateSelection]
  )

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || visualOptions.length === 0) {
      if (event.key === "Escape") {
        setOpen(false)
      }
      return
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        setActiveIndex((prev) => (prev + 1) % visualOptions.length)
        break
      case "ArrowUp":
        event.preventDefault()
        setActiveIndex((prev) =>
          prev <= 0 ? visualOptions.length - 1 : prev - 1
        )
        break
      case "Enter":
        event.preventDefault()
        if (activeIndex >= 0 && visualOptions[activeIndex]) {
          handleSelect(visualOptions[activeIndex])
        }
        break
      case "Escape":
        event.preventDefault()
        setOpen(false)
        setActiveIndex(-1)
        break
      default:
        break
    }
  }

  let visualIndex = -1

  return (
    <div className="search-container" ref={dropdownRef}>
      <div className="search-icon" aria-hidden="true">
        <AiOutlineSearch />
      </div>
      <input
        ref={inputRef}
        id={props.id}
        type="search"
        role="combobox"
        aria-label="Search visualizers"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          activeIndex >= 0 ? visualOptions[activeIndex]?.optionId : undefined
        }
        aria-autocomplete="list"
        className="search-input"
        placeholder="Search visualizers, games, simulations..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onFocus={() => inputValue.trim() && setOpen(filteredOptions.length > 0)}
        onKeyDown={handleKeyDown}
      />
      {open && groupedOptions.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          className="search-dropdown"
          aria-label="Search results"
        >
          {groupedOptions.map((group) => (
            <React.Fragment key={group.category}>
              <li className="search-dropdown-category" role="presentation">
                {group.category}
              </li>
              {group.options.map((option) => {
                visualIndex += 1
                const currentIndex = visualIndex
                const isActive = currentIndex === activeIndex
                const matches = match(option.displayTitle, inputValue)
                const parts = parse(option.displayTitle, matches)

                return (
                  <li
                    key={option.optionId}
                    id={option.optionId}
                    role="option"
                    aria-selected={isActive}
                    className={`search-dropdown-item${
                      isActive ? " active" : ""
                    }`}
                    onMouseEnter={() => setActiveIndex(currentIndex)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(option)}
                  >
                    <div>
                      {parts.map((part, idx) => (
                        <span
                          key={idx}
                          className={
                            part.highlight ? "search-highlight" : undefined
                          }
                        >
                          {part.text}
                        </span>
                      ))}
                    </div>
                  </li>
                )
              })}
            </React.Fragment>
          ))}
        </ul>
      )}
    </div>
  )
}
