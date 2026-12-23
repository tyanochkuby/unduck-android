// Rebuilds the bang names shown in the app from DuckDuckGo's bang list. UnDuck's own table has no names.
// Run with `bun run sync-bang-names`, then commit the result. Output: one `trigger\tname` line per bang.
import { writeFile } from 'node:fs/promises'

const response = await fetch('https://duckduckgo.com/bang.js')
if (!response.ok) throw new Error(`bang.js: HTTP ${response.status}`)
const bangs = await response.json()
const lines = bangs.map(({ t, s }) => `${t}\t${s.replace(/\s+/g, ' ').trim()}`)
await writeFile(new URL('../android/app/src/main/assets/bang-names.txt', import.meta.url), `${lines.join('\n')}\n`)
console.log(`Wrote ${lines.length} names.`)
