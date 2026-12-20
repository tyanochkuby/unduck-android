import { MMKV } from 'nitro-mmkv'

const store = new MMKV({ id: 'history' })
const key = 'queries'
const limit = 50

/** Past queries, newest first. */
export function readHistory(): string[] {
  const raw = store.getString(key)
  return raw ? JSON.parse(raw) : []
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

export function remember(query: string) {
  const rest = readHistory().filter((item) => !same(item, query))
  store.set(key, JSON.stringify([query, ...rest].slice(0, limit)))
}

export function forget(query: string) {
  store.set(key, JSON.stringify(readHistory().filter((item) => item !== query)))
}

export function clearHistory() {
  store.remove(key)
}
