import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X, ArrowRight, Hash } from 'lucide-react'
import { cn } from '../utils/helpers'
import { SEARCH_DATA, type SearchEntry } from '../utils/searchData'
import { useDocsStore } from '../store/useDocsStore'

const METHOD_PILL: Record<string, string> = {
  GET:    'bg-emerald-50 text-emerald-700',
  POST:   'bg-brand-50 text-brand-700',
  PUT:    'bg-amber-50 text-amber-700',
  PATCH:  'bg-violet-50 text-violet-700',
  DELETE: 'bg-rose-50 text-rose-700',
}

const matches = (entry: SearchEntry, query: string): boolean => {
  const q = query.toLowerCase().trim()
  if (!q) return false
  const haystack = [
    entry.title,
    entry.subtitle ?? '',
    entry.tag,
    entry.path ?? '',
    ...(entry.keywords ?? []),
  ]
    .join(' ')
    .toLowerCase()
  return q.split(/\s+/).every((word) => haystack.includes(word))
}

const highlight = (text: string, query: string): React.ReactNode => {
  const q = query.trim()
  if (!q) return text
  const regex = new RegExp(`(${q.split(/\s+/).join('|')})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-brand-100 text-brand-800 rounded px-0.5 not-italic">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

/**
 * Inline search bar with a dropdown panel directly below it.
 * Drop this wherever the search bar lives — no modal/portal needed.
 */
export const SearchBar: React.FC = () => {
  const { navigateTo, searchOpen, setSearchOpen } = useDocsStore()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const results = query.trim() ? SEARCH_DATA.filter((e) => matches(e, query)) : []

  // Open → focus input
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 30)
    } else {
      setQuery('')
      setActiveIndex(0)
    }
  }, [searchOpen])

  // Reset active index when results change
  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  // Close on outside click
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
    }
    if (searchOpen) document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [searchOpen, setSearchOpen])

  const handleSelect = useCallback(
    (entry: SearchEntry) => {
      navigateTo(entry.id)
      setSearchOpen(false)
    },
    [navigateTo, setSearchOpen],
  )

  // Keyboard navigation
  useEffect(() => {
    if (!searchOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((i) => Math.min(i + 1, results.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((i) => Math.max(i - 1, 0))
      } else if (e.key === 'Enter' && results[activeIndex]) {
        handleSelect(results[activeIndex])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searchOpen, results, activeIndex, handleSelect, setSearchOpen])

  // Scroll active item into view
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  return (
    <div ref={containerRef} className="relative flex-1 max-w-lg">
      {/* Input row */}
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors bg-slate-50',
          searchOpen
            ? 'border-brand-400 ring-2 ring-brand-100 bg-white'
            : 'border-slate-200 hover:border-slate-300 cursor-pointer',
        )}
        onClick={() => setSearchOpen(true)}
      >
        <Search size={14} className="text-slate-400 shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setSearchOpen(true)}
          placeholder="Search docs..."
          className="flex-1 bg-transparent text-slate-800 placeholder:text-slate-400 text-sm outline-none"
        />
        {query ? (
          <button
            onClick={(e) => { e.stopPropagation(); setQuery('') }}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={13} />
          </button>
        ) : (
          <kbd className="text-[10px] border border-slate-200 rounded px-1.5 py-0.5 bg-white text-slate-400 shrink-0">
            ⌘K
          </kbd>
        )}
      </div>

      {/* Dropdown panel */}
      {searchOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden z-50">
          {/* Empty state */}
          {query.trim() === '' && (
            <p className="px-4 py-5 text-sm text-slate-400 text-center">
              Type to search endpoints, sections, error codes…
            </p>
          )}

          {/* No results */}
          {query.trim() !== '' && results.length === 0 && (
            <p className="px-4 py-5 text-sm text-slate-400 text-center">
              No results for <span className="text-slate-600 font-medium">"{query}"</span>
            </p>
          )}

          {/* Results list */}
          {results.length > 0 && (
            <div ref={listRef} className="max-h-[360px] overflow-y-auto py-1">
              {results.map((entry, i) => (
                <button
                  key={`${entry.id}-${i}`}
                  data-index={i}
                  onClick={() => handleSelect(entry)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors',
                    activeIndex === i ? 'bg-slate-50' : '',
                  )}
                >
                  {/* Icon */}
                  <div className="shrink-0 w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                    {entry.type === 'endpoint' && entry.method ? (
                      <span className={cn('text-[9px] font-bold font-mono', METHOD_PILL[entry.method]?.split(' ')[1])}>
                        {entry.method.slice(0, 3)}
                      </span>
                    ) : (
                      <Hash size={11} className="text-slate-400" />
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {entry.type === 'endpoint' && entry.method && (
                        <span className={cn('text-[10px] font-mono font-semibold px-1 py-0.5 rounded', METHOD_PILL[entry.method])}>
                          {entry.method}
                        </span>
                      )}
                      <span className="text-sm text-slate-800 font-medium truncate">
                        {highlight(entry.title, query)}
                      </span>
                    </div>
                    {entry.subtitle && (
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {highlight(entry.subtitle, query)}
                      </p>
                    )}
                  </div>

                  {/* Tag + arrow */}
                  <div className="shrink-0 flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 hidden sm:block whitespace-nowrap">
                      {entry.tag}
                    </span>
                    <ArrowRight
                      size={12}
                      className={cn('transition-opacity', activeIndex === i ? 'opacity-40' : 'opacity-0')}
                    />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Footer hints */}
          <div className="px-3 py-2 border-t border-slate-100 flex items-center gap-3 text-[11px] text-slate-400">
            <span><kbd className="border border-slate-200 rounded px-1 py-0.5 bg-slate-50">↑↓</kbd> navigate</span>
            <span><kbd className="border border-slate-200 rounded px-1 py-0.5 bg-slate-50">↵</kbd> open</span>
            <span><kbd className="border border-slate-200 rounded px-1 py-0.5 bg-slate-50">Esc</kbd> close</span>
          </div>
        </div>
      )}
    </div>
  )
}
