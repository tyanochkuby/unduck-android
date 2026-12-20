import { useEffect, useMemo, useState } from 'react'

export type Suggestion = { text: string; kind: 'history' | 'remote' }

const recentLimit = 8
const historyMatchLimit = 3
const totalLimit = 8

async function fetchPhrases(query: string, signal: AbortSignal): Promise<string[]> {
  const response = await fetch(`https://duckduckgo.com/ac/?type=list&q=${encodeURIComponent(query)}`, { signal })
  if (!response.ok) return []
  // The body is `[query, [phrase, ...]]`.
  const body = await response.json()
  if (!Array.isArray(body) || !Array.isArray(body[1])) return []
  return body[1].filter((phrase) => typeof phrase === 'string')
}

/**
 * Recent searches for an empty query. Otherwise past searches that start with the query,
 * followed by DuckDuckGo autocomplete. The previous autocomplete stays while the next one loads.
 */
export function useSuggestions(query: string, history: string[]): Suggestion[] {
  const trimmed = query.trim()
  const [remote, setRemote] = useState({ query: '', phrases: [] as string[] })

  useEffect(() => {
    if (!trimmed) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      fetchPhrases(trimmed, controller.signal)
        .then((phrases) => setRemote({ query: trimmed, phrases }))
        .catch(() => {})
    }, 60)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed])

  return useMemo(() => {
    if (!trimmed) return history.slice(0, recentLimit).map((text) => ({ text, kind: 'history' as const }))
    const lower = trimmed.toLowerCase()
    const past = history
      .filter((item) => item.toLowerCase().startsWith(lower) && item.toLowerCase() !== lower)
      .slice(0, historyMatchLimit)
    const shown = new Set([lower, ...past.map((item) => item.toLowerCase())])
    const fresh = lower.startsWith(remote.query.toLowerCase()) ? remote.phrases : []
    const phrases = fresh.filter((phrase) => !shown.has(phrase.toLowerCase()))
    return [
      ...past.map((text) => ({ text, kind: 'history' as const })),
      ...phrases.map((text) => ({ text, kind: 'remote' as const })),
    ].slice(0, totalLimit)
  }, [trimmed, history, remote])
}
